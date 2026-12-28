const Store = require("../models/storeModel");
const HttpError = require("../utils/httpError");

//display the stores of the connected user
const getMyStores = async (req, res) => {
  const filter = req.user.role === "staff" ? { _id: req.user.storeID } : { userID: req.user.id };
  res.send(await Store.find(filter));
};

//Create new Store
const createStore = async (req, res) => {
  const name = String(req.body.name || "").trim();
  if (!/^(?!-)(?!.*--)[A-Za-z0-9-]{1,63}(?<!-)$/.test(name)) throw new HttpError(400, "Store name is invalid");
  if (await Store.findByName(name)) throw new HttpError(409, "Name not available");

  const store = await Store.create({ name, userID: req.user.id });
  res.status(201).send(store);
};

module.exports = { getMyStores, createStore };
