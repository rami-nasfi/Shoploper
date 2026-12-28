const Order = require("../models/orderModel");
const Store = require("../models/storeModel");
const HttpError = require("../utils/httpError");
const normalizePhone = require("../utils/phone");
const { COUNTRIES, getCountry } = require("../utils/countries");
const { getStoreFor, getRights, isOwner } = require("../utils/storeAccess");

// The rights are sent too, so the client can hide what the user cannot do.
// The server still checks them on every request.
const withRights = (user, store) => ({ ...store.toJSON(), rights: getRights(user, store), isOwner: isOwner(user, store) });

//display the stores of the connected user
const getMyStores = async (req, res) => {
  const filter = req.user.role === "staff" ? { _id: req.user.storeID } : { userID: req.user.id };
  const stores = await Store.find(filter);
  res.send(stores.map((store) => withRights(req.user, store)));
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

const readMobileMoney = ({ enabled, operator, number, holder } = {}, country) => {
  const { mobileMoney: operators } = getCountry(country);
  const result = {
    enabled: enabled === true,
    operator: operators.includes(operator) ? operator : "",
    number: readPhone(number, country, "Mobile money number"),
    holder: String(holder || ""),
  };
  if (result.enabled && !(result.operator && result.number && result.holder.trim())) {
    throw new HttpError(400, "Fill in the operator, the number and the name of the mobile money account");
  }
  return result;
};

//settings of the store
const updateStore = async (req, res) => {
  const store = await getStoreFor(req.user, req.params.id, "shop");
  const { description, country = store.country, whatsapp, cashOnDelivery, mobileMoney } = req.body;

  const oldCurrency = store.currency;
  store.set({ description, country, cashOnDelivery });
  // Old prices and earnings would be wrong in another currency
  if (store.currency !== oldCurrency && (await Order.exists({ storeID: store.id }))) {
    throw new HttpError(409, "This store already has orders, so its currency cannot change. Create another store.");
  }
  store.whatsapp = readPhone(whatsapp, store.country, "WhatsApp number");
  // The customers send their money to this account: only the owner can change it
  if (isOwner(req.user, store)) store.mobileMoney = readMobileMoney(mobileMoney, store.country);
  await store.save();
  res.send(withRights(req.user, store));
};

module.exports = { getMyStores, getCountries, createStore, updateStore };
