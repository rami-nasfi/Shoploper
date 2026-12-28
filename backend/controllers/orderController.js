const Order = require("../models/orderModel");
const Customer = require("../models/customerModel");
const Store = require("../models/storeModel");
const HttpError = require("../utils/httpError");
const logActivity = require("../utils/activity");
const { getStoreFor } = require("../utils/storeAccess");
const { OWNER } = require("../utils/rights");
const { priceCart } = require("../utils/pricing");
const { readItems, takeStock, returnStock } = require("../utils/orderItems");
const { readListQuery, countPages } = require("../utils/pagination");

const { NEXT_STATUS, CLOSED_STATUS } = Order;

// Finds an order and checks that the user can use its store
const findOrder = async (user, id, right) => {
  const order = await Order.findById(id);
  if (!order) throw new HttpError(404, "Order not found");
  const store = await getStoreFor(user, order.storeID, right);
  return { order, store };
};

// Display the orders of a store, the search looks at the customer name, the phone and the number
const getAllOrders = async (req, res) => {
  const store = await getStoreFor(req.user, req.query.storeID, "orders");
  const { perPage, skip, search, status } = readListQuery(req.query);

  const condition = { storeID: store.id, $or: [{ customerName: search }, { phone: search }] };
  const number = Number(String(req.query.filter || "").replace("#", ""));
  if (number) condition.$or.push({ number });
  if (status) condition.status = status;
  const [total, orders] = await Promise.all([
    Order.countDocuments(condition),
    Order.find(condition).sort({ createdAt: -1 }).skip(skip).limit(perPage),
  ]);
  res.send({ orders, totalPages: countPages(total, perPage) });
};

//display one order, with what can be done next
const getOneOrder = async (req, res) => {
  const { order } = await findOrder(req.user, req.params.id, "orders");
  res.send({ ...order.toObject(), nextStatus: NEXT_STATUS[order.status] });
};

//Create new Order, written by the team
const createOrder = async (req, res) => {
  const store = await getStoreFor(req.user, req.body.storeID, "orders");
  const customer = await Customer.findOne({ _id: String(req.body.customerID), storeID: store.id });
  if (!customer) throw new HttpError(400, "Customer not found in this store");

  const cart = await readItems(req.body.items, { storeID: store.id, status: "Active" }, { needOptions: false });
  if (cart.missing.length) throw new HttpError(400, "One of the products is not available");
  if (cart.problem) throw new HttpError(409, cart.problem);
  const { items, total } = priceCart({ items: cart.items, decimals: store.decimals });
  await takeStock(items);
  const order = await Order.create({
    number: await Store.nextOrderNumber(store.id),
    customerID: customer.id,
    customerName: customer.name,
    phone: customer.phone,
    storeID: store.id,
    items,
    total,
    currency: store.currency,
  });
  res.status(201).send(order);
};

//Update the status of an order, or say that it is paid
const updateOrder = async (req, res) => {
  const { order, store } = await findOrder(req.user, req.params.id, "orders");
  const { status, paid } = req.body;
  if (typeof paid === "boolean") order.paid = paid;

  if (status && status !== order.status) {
    if (!NEXT_STATUS[order.status].includes(status)) throw new HttpError(400, `An order cannot go from ${order.status} to ${status}`);
    // The old status is part of the condition: two people who click at the same time change it only once
    const { matchedCount } = await Order.updateOne({ _id: order.id, status: order.status }, { status });
    if (!matchedCount) throw new HttpError(409, "Somebody else just changed this order, please reload the page");
    order.status = status;
    if (CLOSED_STATUS.includes(status)) await returnStock(order.items);
  }
  await order.save();
  await logActivity(req.user, store, `Order #${order.number}: ${status || (paid ? "paid" : "not paid")}`);
  res.send({ ...order.toObject(), nextStatus: NEXT_STATUS[order.status] });
};

//Delete order
const deleteOrder = async (req, res) => {
  const { order } = await findOrder(req.user, req.params.id, OWNER);
  if (!CLOSED_STATUS.includes(order.status) && order.status !== "Delivered") await returnStock(order.items);
  await order.deleteOne();
  res.send({ message: "Order deleted" });
};

// Excel runs a cell that starts with = + - or @, so a customer could hide a formula in his name.
// The quote in front turns it into text.
const toCell = (value) => {
  const text = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
};

//all the orders in a file for Excel
const exportOrders = async (req, res) => {
  const store = await getStoreFor(req.user, req.query.storeID, "export");
  const orders = await Order.find({ storeID: store.id }).sort({ createdAt: -1 }).limit(10000);
  const header = ["Order", "Date", "Customer", "Phone", "City", "Address", "Products", "Total", "Currency", "Status", "Paid"];
  const rows = orders.map((order) => [
    order.number,
    order.createdAt.toISOString(),
    order.customerName,
    order.phone,
    order.zone,
    order.address,
    order.items.map(({ name, options, quantity }) => `${quantity} x ${[name, ...options].join(" ")}`).join(", "),
    order.total,
    order.currency,
    order.status,
    order.paid ? "yes" : "no",
  ]);
  await logActivity(req.user, store, "Downloaded the orders");
  // The first character tells Excel that the file is in UTF-8
  res.type("text/csv").send("\ufeff" + [header, ...rows].map((row) => row.map(toCell).join(",")).join("\r\n"));
};

module.exports = { getAllOrders, getOneOrder, createOrder, updateOrder, deleteOrder, exportOrders };
