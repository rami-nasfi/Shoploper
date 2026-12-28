const Customer = require("../models/customerModel");
const Order = require("../models/orderModel");
const HttpError = require("../utils/httpError");
const normalizePhone = require("../utils/phone");
const createReference = require("../utils/reference");
const { readItems, calculateTotal } = require("../utils/orderItems");
const { findStore, visibleProducts } = require("./shopController");

const HOUR = 60 * 60 * 1000;
const MAX_PER_PHONE = 5;
const MAX_PER_STORE = 200;

const readCart = async (store, lines) => {
  const { items, missing } = await readItems(lines, await visibleProducts(store.id));
  return { items, missing, total: calculateTotal(items, store.decimals) };
};

//the cart with the prices of today: the browser keeps only ids and quantities
const getCart = async (req, res) => {
  const store = await findStore(req.params.name);
  res.send(await readCart(store, req.body.items));
};

// Everybody can order, so stop somebody who sends many false orders
const checkLimits = async (storeID, phone) => {
  const recent = { storeID, source: "shop", createdAt: { $gt: new Date(Date.now() - HOUR) } };
  const [fromPhone, fromStore] = await Promise.all([Order.countDocuments({ ...recent, phone }), Order.countDocuments(recent)]);
  if (fromPhone >= MAX_PER_PHONE || fromStore >= MAX_PER_STORE) throw new HttpError(429, "Too many orders, please try again later");
};

const readText = (value, label, { max, required = true }) => {
  const text = typeof value === "string" ? value.trim() : "";
  if (required && !text) throw new HttpError(400, `${label} is required`);
  if (text.length > max) throw new HttpError(400, `${label} is too long`);
  return text;
};

const readPayment = (store, body) => {
  if (body.paymentMethod === "cash" && store.cashOnDelivery) return { paymentMethod: "cash" };
  if (body.paymentMethod === "mobile_money" && store.mobileMoney.enabled) {
    return {
      paymentMethod: "mobile_money",
      paymentOperator: store.mobileMoney.operator,
      // The merchant looks for this number in his account, then sets the order to Paid
      paymentReference: readText(body.paymentReference, "Transaction number", { max: 60 }),
    };
  }
  throw new HttpError(400, "Choose a way to pay");
};

//order of a visitor, without an account
const createShopOrder = async (req, res) => {
  const store = await findStore(req.params.name);
  const name = readText(req.body.name, "Name", { max: 80 });
  const address = readText(req.body.address, "Address", { max: 200 });
  const note = readText(req.body.note, "Note", { max: 300, required: false });
  const phone = normalizePhone(req.body.phone, store.country);
  if (!phone) throw new HttpError(400, store.country ? "Phone number is invalid" : "Write the phone number with its country code, like +216 20 123 456");
  const payment = readPayment(store, req.body);

  const { items, missing, total } = await readCart(store, req.body.items);
  // The visitor must agree to the real price, so tell him if it is not the one he saw
  if (missing.length || total !== Number(req.body.expectedTotal)) {
    throw new HttpError(409, "The price or a product has changed, please check your cart");
  }
  await checkLimits(store.id, phone);

  // The same phone is the same customer. His saved name is not changed: anybody can write any number here.
  const customer = (await Customer.findOne({ storeID: store.id, phone })) || (await Customer.create({ storeID: store.id, name, phone }));
  const order = await Order.create({
    customerID: customer.id,
    customerName: name,
    storeID: store.id,
    reference: createReference(),
    phone,
    address,
    note,
    items,
    total,
    currency: store.currency,
    source: "shop",
    ...payment,
  });
  // Only what the visitor already knows
  res.status(201).send({ reference: order.reference, items, total, currency: order.currency, paymentMethod: order.paymentMethod });
};

module.exports = { getCart, createShopOrder };
