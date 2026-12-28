const Code = require("../models/codeModel");
const Customer = require("../models/customerModel");
const Order = require("../models/orderModel");
const Review = require("../models/reviewModel");
const Store = require("../models/storeModel");
const HttpError = require("../utils/httpError");
const normalizePhone = require("../utils/phone");
const { readItems, takeStock, returnStock } = require("../utils/orderItems");
const { priceCart } = require("../utils/pricing");
const { findStore, visibleProducts, getActiveOffers } = require("./shopController");
const { markOrdered } = require("./visitController");

const HOUR = 60 * 60 * 1000;
const MAX_PER_PHONE = 5;
const MAX_PER_STORE = 200;

// The code must exist, have uses left, and the order must be big enough
const readCode = async (storeID, text, amount) => {
  if (typeof text !== "string" || !text.trim()) return {};
  const code = await Code.findOne({ storeID, code: text.trim().toUpperCase() });
  if (!code || (code.maxUses !== null && code.uses >= code.maxUses)) return { codeError: "This code is not valid" };
  if (amount < code.minimum) return { codeError: "Your order is too small for this code" };
  return { code };
};

// The whole price of a cart. The order uses it too, so both always give the same total.
const readCart = async (store, { items: lines, zoneID, code: codeText }) => {
  const { items, missing, problem } = await readItems(lines, await visibleProducts(store.id));
  const offers = await getActiveOffers(store.id);
  // zone is null until the visitor chooses one, so the total has no delivery yet
  const zone = store.zones.find(({ id }) => id === zoneID) || null;
  const cart = { items, offers, zone, decimals: store.decimals };

  const { subtotal, discount } = priceCart(cart);
  const { code = null, codeError = null } = await readCode(store.id, codeText, subtotal - discount);
  return { ...priceCart({ ...cart, code }), missing, problem, zone, code: code?.code || null, codeError };
};

//the cart with the prices of today: the browser keeps only ids, choices and quantities
const getCart = async (req, res) => {
  const store = await findStore(req.params.name);
  res.send(await readCart(store, req.body));
};

// Everybody can order, so stop somebody who sends many false orders
const checkLimits = async (storeID, phone) => {
  const recent = { storeID, fromShop: true, createdAt: { $gt: new Date(Date.now() - HOUR) } };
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
  const account = store.accounts.find(({ operator }) => operator === body.paymentOperator);
  if (body.paymentMethod === "mobile_money" && account) {
    return {
      paymentMethod: "mobile_money",
      paymentOperator: account.operator,
      // The merchant looks for this number in his account, then marks the order as paid
      paymentReference: readText(body.paymentReference, "Transaction number", { max: 60 }),
    };
  }
  throw new HttpError(400, "Choose a way to pay");
};

// Counts one use of the code, but only if one is left at this very moment
const takeCode = async (storeID, code) => {
  if (!code) return;
  const canUse = { storeID, code, $or: [{ maxUses: null }, { $expr: { $lt: ["$uses", "$maxUses"] } }] };
  const { matchedCount } = await Code.updateOne(canUse, { $inc: { uses: 1 } });
  if (!matchedCount) throw new HttpError(409, "This code was just used up, please check your order");
};
const returnCode = (storeID, code) => code && Code.updateOne({ storeID, code }, { $inc: { uses: -1 } });

//order of a visitor, without an account
const createShopOrder = async (req, res) => {
  const store = await findStore(req.params.name);
  if (!store.isOpen) throw new HttpError(403, "This store is closed for now");
  const name = readText(req.body.name, "Name", { max: 80 });
  const address = readText(req.body.address, "Address", { max: 300 });
  const note = readText(req.body.note, "Note", { max: 300, required: false });
  const phone = normalizePhone(req.body.phone, store.country);
  if (!phone) throw new HttpError(400, store.country ? "Phone number is invalid" : "Write the phone number with its country code, like +216 20 123 456");
  const payment = readPayment(store, req.body);

  const cart = await readCart(store, req.body);
  if (store.zones.length && !cart.zone) throw new HttpError(400, "Choose where to deliver");
  if (cart.problem) throw new HttpError(409, cart.problem);
  if (cart.codeError) throw new HttpError(409, cart.codeError);
  // The visitor must agree to the real price, so tell him if it is not the one he saw
  if (cart.missing.length || cart.total !== Number(req.body.expectedTotal)) {
    throw new HttpError(409, "The price or a product has changed, please check your order");
  }
  await checkLimits(store.id, phone);

  await takeCode(store.id, cart.code);
  let stockTaken = false;
  try {
    await takeStock(cart.items);
    stockTaken = true;
    // The same phone is the same customer. His saved name is not changed: anybody can write any number here.
    const customer = (await Customer.findOne({ storeID: store.id, phone })) || (await Customer.create({ storeID: store.id, name, phone }));
    const order = await Order.create({
      number: await Store.nextOrderNumber(store.id),
      customerID: customer.id,
      customerName: name,
      storeID: store.id,
      phone,
      address,
      note,
      items: cart.items,
      code: cart.code,
      codeDiscount: cart.codeDiscount,
      zone: cart.zone?.name,
      deliveryFee: cart.deliveryFee,
      total: cart.total,
      currency: store.currency,
      source: await markOrdered(store.id, req.body.visitorID),
      fromShop: true,
      ...payment,
    });
    // Only what the visitor already knows
    const { number, items, codeDiscount, zone, deliveryFee, total, currency, paymentMethod } = order;
    res.status(201).send({ number, items, codeDiscount, zone, deliveryFee, total, currency, paymentMethod });
  } catch (error) {
    // No order was saved, so give back what was taken for it
    if (stockTaken) await returnStock(cart.items);
    await returnCode(store.id, cart.code);
    throw error;
  }
};

//review of a customer: the order number and the phone prove that he bought the product
const createReview = async (req, res) => {
  const store = await findStore(req.params.name);
  const phone = normalizePhone(req.body.phone, store.country);
  const order =
    phone && (await Order.findOne({ storeID: store.id, number: Number(req.body.number) || 0, phone, status: "Delivered", "items.productID": req.params.id }));
  if (!order) throw new HttpError(400, "We found no delivered order of this product with this number and phone");
  if (await Review.exists({ orderID: order.id, productID: req.params.id })) throw new HttpError(409, "You already wrote a review for this order");

  const { name, stars, text } = req.body;
  await Review.create({ storeID: store.id, productID: req.params.id, orderID: order.id, name, stars, text });
  res.status(201).send({ message: "Thank you! Your review will be shown after the shop has read it." });
};

module.exports = { getCart, createShopOrder, createReview };
