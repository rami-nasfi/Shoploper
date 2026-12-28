const Order = require("../models/orderModel");
const Store = require("../models/storeModel");
const Visitor = require("../models/visitorModel");
const HttpError = require("../utils/httpError");
const logActivity = require("../utils/activity");
const normalizePhone = require("../utils/phone");
const { COUNTRIES, getCountry } = require("../utils/countries");
const { getStoreFor, getRights, isOwner } = require("../utils/storeAccess");
const { MEMBER } = require("../utils/rights");

const FIVE_MINUTES = 5 * 60 * 1000;

// The rights are sent too, so the client can hide what the user cannot do.
// The server still checks them on every request.
const withRights = (user, store) => ({ ...store.toJSON(), rights: getRights(user, store), isOwner: isOwner(user, store) });

const countVisitorsNow = (storeID) => Visitor.countDocuments({ storeID, updatedAt: { $gt: new Date(Date.now() - FIVE_MINUTES) } });

//display the stores of the connected user
const getMyStores = async (req, res) => {
  const filter = req.user.role === "staff" ? { _id: req.user.storeID } : { userID: req.user.id };
  const stores = await Store.find(filter).sort({ createdAt: 1 });
  const data = await Promise.all(
    stores.map(async (store) => {
      const [pendingOrders, visitorsNow] = await Promise.all([Order.countDocuments({ storeID: store.id, status: "Pending" }), countVisitorsNow(store.id)]);
      const rights = getRights(req.user, store);
      return {
        ...withRights(req.user, store),
        pendingOrders: rights.includes("orders") ? pendingOrders : 0,
        visitorsNow: rights.includes("analytics") ? visitorsNow : null,
      };
    })
  );
  res.send(data);
};

//countries for the settings page
const getCountries = async (req, res) => {
  res.send(COUNTRIES);
};

//Create new Store
const createStore = async (req, res) => {
  const name = String(req.body.name || "").trim();
  if (!/^(?!-)(?!.*--)[A-Za-z0-9-]{1,63}(?<!-)$/.test(name)) throw new HttpError(400, "Store name is invalid");
  if (await Store.findByName(name)) throw new HttpError(409, "Name not available");

  const store = await Store.create({ name, country: req.body.country || "", userID: req.user.id });
  res.status(201).send(withRights(req.user, store));
};

const readPhone = (value, country, label) => {
  if (!value) return "";
  const phone = normalizePhone(value, country);
  if (!phone) throw new HttpError(400, `${label} is invalid`);
  return phone;
};

// One account for each operator of the country, the empty ones are left out
const readAccounts = (accounts, country) => {
  const { mobileMoney } = getCountry(country);
  return mobileMoney
    .map((operator) => (Array.isArray(accounts) ? accounts : []).find((account) => account?.operator === operator))
    .filter((account) => account?.number)
    .map(({ operator, number, holder }) => ({ operator, number: readPhone(number, country, `${operator} number`), holder }));
};

//settings of the store
const updateStore = async (req, res) => {
  const store = await getStoreFor(req.user, req.params.id, "settings");
  const { country = store.country, whatsapp, cashOnDelivery, policy } = req.body;

  const oldCurrency = store.currency;
  store.set({ country, cashOnDelivery, policy });
  // Old prices and sales would be wrong in another currency
  if (store.currency !== oldCurrency && (await Order.exists({ storeID: store.id }))) {
    throw new HttpError(409, "This store already has orders, so its currency cannot change. Create another store.");
  }
  store.whatsapp = readPhone(whatsapp, store.country, "WhatsApp number");
  // The customers send their money to these accounts: only the owner can change them
  if (isOwner(req.user, store)) store.accounts = readAccounts(req.body.accounts, store.country);
  await store.save();
  await logActivity(req.user, store, "Changed the settings");
  res.send(withRights(req.user, store));
};

//open or close the store
const openStore = async (req, res) => {
  const store = await getStoreFor(req.user, req.params.id, "settings");
  store.isOpen = req.body.isOpen === true;
  await store.save();
  await logActivity(req.user, store, store.isOpen ? "Opened the store" : "Closed the store");
  res.send(withRights(req.user, store));
};

//add a delivery zone
const addZone = async (req, res) => {
  const store = await getStoreFor(req.user, req.params.id, "settings");
  if (store.zones.length >= 50) throw new HttpError(400, "A store cannot have more than 50 zones");
  const { name, fee, delay } = req.body;
  store.zones.push({ name, fee, delay });
  await store.save();
  res.status(201).send(withRights(req.user, store));
};

//remove a delivery zone
const deleteZone = async (req, res) => {
  const store = await getStoreFor(req.user, req.params.id, "settings");
  store.zones.pull({ _id: req.params.zoneID });
  await store.save();
  res.send(withRights(req.user, store));
};

//visitors of the last minutes
const getVisitorsNow = async (req, res) => {
  const store = await getStoreFor(req.user, req.params.id, MEMBER);
  res.send({ visitorsNow: await countVisitorsNow(store.id) });
};

module.exports = { getMyStores, getCountries, createStore, updateStore, openStore, addZone, deleteZone, getVisitorsNow };
