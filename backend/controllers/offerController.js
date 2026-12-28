const Code = require("../models/codeModel");
const Offer = require("../models/offerModel");
const Product = require("../models/productModel");
const HttpError = require("../utils/httpError");
const logActivity = require("../utils/activity");
const { getStoreFor } = require("../utils/storeAccess");

//offers and codes of a store
const getOffers = async (req, res) => {
  const store = await getStoreFor(req.user, req.query.storeID, "offers");
  const [offers, codes, products] = await Promise.all([
    Offer.find({ storeID: store.id }).sort({ createdAt: -1 }).populate("productID", "name"),
    Code.find({ storeID: store.id }).sort({ createdAt: -1 }),
    Product.find({ storeID: store.id }).sort({ name: 1 }).select("name"),
  ]);
  res.send({ offers, codes, products });
};

// Finds an offer or a code and checks that the user can use its store
const findIn = async (Model, user, id) => {
  const item = await Model.findById(id);
  if (!item) throw new HttpError(404, "Offer not found");
  const store = await getStoreFor(user, item.storeID, "offers");
  return { item, store };
};

const createOffer = async (req, res) => {
  const store = await getStoreFor(req.user, req.body.storeID, "offers");
  const { type, tiers, popular, buy, free, percent, endsAt, minimum } = req.body;
  const productID = req.body.productID || null;
  if (productID && !(await Product.exists({ _id: String(productID), storeID: store.id }))) throw new HttpError(400, "This product is from another store");
  const offer = await Offer.create({ storeID: store.id, type, productID, tiers, popular, buy, free, percent, endsAt, minimum });
  await logActivity(req.user, store, "Started an offer");
  res.status(201).send(offer);
};

//pause or resume
const updateOffer = async (req, res) => {
  const { item, store } = await findIn(Offer, req.user, req.params.id);
  item.active = req.body.active === true;
  await item.save();
  await logActivity(req.user, store, item.active ? "Resumed an offer" : "Paused an offer");
  res.send(item);
};

const deleteOffer = async (req, res) => {
  const { item, store } = await findIn(Offer, req.user, req.params.id);
  await item.deleteOne();
  await logActivity(req.user, store, "Deleted an offer");
  res.send({ message: "Offer deleted" });
};

const createCode = async (req, res) => {
  const store = await getStoreFor(req.user, req.body.storeID, "offers");
  const { kind, value, minimum, maxUses } = req.body;
  const text = String(req.body.code || "").trim().toUpperCase();
  if (await Code.exists({ storeID: store.id, code: text })) throw new HttpError(409, "This code already exists");
  const code = await Code.create({ storeID: store.id, code: text, kind, value, minimum: minimum || 0, maxUses: maxUses || null });
  await logActivity(req.user, store, `Created the code ${code.code}`);
  res.status(201).send(code);
};

const deleteCode = async (req, res) => {
  const { item, store } = await findIn(Code, req.user, req.params.id);
  await item.deleteOne();
  await logActivity(req.user, store, `Deleted the code ${item.code}`);
  res.send({ message: "Code deleted" });
};

module.exports = { getOffers, createOffer, updateOffer, deleteOffer, createCode, deleteCode };
