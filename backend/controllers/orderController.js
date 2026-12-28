const Order = require("../models/orderModel");
const Customer = require("../models/customerModel");
const HttpError = require("../utils/httpError");
const { getStoreFor } = require("../utils/storeAccess");
const { OWNER } = require("../utils/rights");
const { readItems, calculateTotal } = require("../utils/orderItems");
const createReference = require("../utils/reference");
const { readListQuery, countPages } = require("../utils/pagination");

// Finds an order and checks that the user can use its store
const findOrder = async (user, id, right) => {
  const order = await Order.findById(id);
  if (!order) throw new HttpError(404, "Order not found");
  await getStoreFor(user, order.storeID, right);
  return order;
};

// Display the orders of a store, the search looks at the customer name, the phone and the reference
const getAllOrders = async (req, res) => {
  const store = await getStoreFor(req.user, req.query.storeID, "orders");
  const { perPage, skip, search, status } = readListQuery(req.query);

  const condition = { storeID: store.id, $or: [{ customerName: search }, { phone: search }, { reference: search }] };
  if (status) condition.status = status;
  const [total, orders] = await Promise.all([
    Order.countDocuments(condition),
    Order.find(condition).sort({ createdAt: -1 }).skip(skip).limit(perPage),
  ]);
  res.send({ orders, totalPages: countPages(total, perPage) });
};

//Create new Order
const createOrder = async (req, res) => {
  const store = await getStoreFor(req.user, req.body.storeID, "orders");
  const customer = await Customer.findOne({ _id: String(req.body.customerID), storeID: store.id });
  if (!customer) throw new HttpError(400, "Customer not found in this store");

  const { items, missing } = await readItems(req.body.items, { storeID: store.id, status: "Active" });
  if (missing.length) throw new HttpError(400, "One of the products is not available");
  const order = await Order.create({
    customerID: customer.id,
    customerName: customer.name,
    phone: customer.phone,
    storeID: store.id,
    reference: createReference(),
    items,
    total: calculateTotal(items, store.decimals),
    currency: store.currency,
  });
  res.status(201).send(order);
};

//Update the status of an order
const updateOrder = async (req, res) => {
  const order = await findOrder(req.user, req.params.id, "orders");
  order.status = req.body.status;
  await order.save();
  res.send(order);
};

//Delete order
const deleteOrder = async (req, res) => {
  const order = await findOrder(req.user, req.params.id, OWNER);
  await order.deleteOne();
  res.send({ message: "Order deleted" });
};

module.exports = { getAllOrders, createOrder, updateOrder, deleteOrder };
