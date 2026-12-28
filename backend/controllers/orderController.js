const Order = require("../models/orderModel");
const Product = require("../models/productModel");
const Category = require("../models/categoryModel");
const HttpError = require("../utils/httpError");
const { getStoreFor } = require("../utils/storeAccess");
const { findCustomer } = require("./customerController");
const { readListQuery, countPages } = require("../utils/pagination");

// Finds an order and checks that the user can use its store
const findOrder = async (user, id) => {
  const order = await Order.findById(id);
  if (!order) throw new HttpError(404, "Order not found");
  await getStoreFor(user, order.storeID);
  return order;
};

// Display the orders of a store, the search looks at the customer name
const getAllOrders = async (req, res) => {
  const store = await getStoreFor(req.user, req.query.storeID);
  const { perPage, skip, search, status } = readListQuery(req.query);

  const condition = { storeID: store.id, customerName: search };
  if (status) condition.status = status;
  const [total, orders] = await Promise.all([
    Order.countDocuments(condition),
    Order.find(condition).sort({ createdAt: -1 }).skip(skip).limit(perPage),
  ]);
  res.send({ orders, totalPages: countPages(total, perPage) });
};

// The client sends only product ids and quantities: names and prices come from
// the database, so nobody can change a price from the browser
const readItems = async (items, storeID) => {
  if (!Array.isArray(items) || items.length === 0) throw new HttpError(400, "Add at least one product");

  const categoryIDs = await Category.find({ storeID }).distinct("_id");
  const products = await Product.find({
    _id: { $in: items.map((item) => item.productID) },
    categoryID: { $in: categoryIDs },
    status: "Active",
  });

  return items.map((item) => {
    const product = products.find(({ id }) => id === item.productID);
    if (!product) throw new HttpError(400, "One of the products is not available");
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) throw new HttpError(400, "Quantity must be at least 1");
    return { productID: product.id, name: product.name, price: product.price, quantity };
  });
};

//Create new Order
const createOrder = async (req, res) => {
  const store = await getStoreFor(req.user, req.body.storeID);
  const customer = await findCustomer(req.user, req.body.customerID);
  if (String(customer.storeID) !== store.id) throw new HttpError(400, "This customer is from another store");

  const items = await readItems(req.body.items, store.id);
  // Prices are added in cents to avoid rounding errors like 0.1 + 0.2
  const cents = items.reduce((sum, item) => sum + Math.round(item.price * 100) * item.quantity, 0);
  const order = await Order.create({
    customerID: customer.id,
    customerName: customer.name,
    storeID: store.id,
    items,
    total: cents / 100,
  });
  res.status(201).send(order);
};

//Update the status of an order
const updateOrder = async (req, res) => {
  const order = await findOrder(req.user, req.params.id);
  order.status = req.body.status;
  await order.save();
  res.send(order);
};

//Delete order
const deleteOrder = async (req, res) => {
  const order = await findOrder(req.user, req.params.id);
  await order.deleteOne();
  res.send({ message: "Order deleted" });
};

module.exports = { getAllOrders, createOrder, updateOrder, deleteOrder };
