const mongoose = require("mongoose");
const Store = require("../models/storeModel");
const HttpError = require("./httpError");
const { RIGHTS, MEMBER, OWNER } = require("./rights");

const LEVELS = [...RIGHTS, MEMBER, OWNER];

const isOwner = (user, store) => user.role === "admin" && String(store.userID) === user.id;

// The owner has all the rights, a staff member only the ones he received
const getRights = (user, store) => (isOwner(user, store) ? RIGHTS : [...(user.rights || [])]);

// Every private route finds its store here, and must say which right it needs.
// An owner can use the stores he created, a staff member only the store he works for.
const getStoreFor = async (user, storeID, right) => {
  // A forgotten right is a mistake in the code: refuse instead of letting everybody in
  if (!LEVELS.includes(right)) throw new Error(`Unknown right: ${right}`);
  if (!mongoose.isValidObjectId(storeID)) throw new HttpError(400, "Invalid store");
  const store = await Store.findById(storeID);
  if (!store) throw new HttpError(404, "Store not found");
  if (isOwner(user, store)) return store;

  const isStaff = user.role === "staff" && String(user.storeID) === store.id;
  if (!isStaff) throw new HttpError(403, "You do not have access to this store");
  if (right === OWNER) throw new HttpError(403, "Only the owner of the store can do this");
  if (right !== MEMBER && !user.rights.includes(right)) throw new HttpError(403, "You do not have the right to do this");
  return store;
};

module.exports = { getStoreFor, getRights, isOwner };
