const mongoose = require("mongoose");
const Store = require("../models/storeModel");
const HttpError = require("./httpError");

// An admin can use the stores he owns, a staff member only the store he works for
const getStoreFor = async (user, storeID) => {
  if (!mongoose.isValidObjectId(storeID)) throw new HttpError(400, "Invalid store");
  const store = await Store.findById(storeID);
  if (!store) throw new HttpError(404, "Store not found");

  const isOwner = user.role === "admin" && String(store.userID) === user.id;
  const isStaff = user.role === "staff" && String(user.storeID) === store.id;
  if (!isOwner && !isStaff) throw new HttpError(403, "You do not have access to this store");
  return store;
};

module.exports = { getStoreFor };
