const Activity = require("../models/activityModel");
const { isOwner } = require("./storeAccess");

// Writes what a staff member did. The owner knows what he did himself.
const logActivity = async (user, store, text) => {
  if (!isOwner(user, store)) await Activity.create({ storeID: store.id, userName: user.name || user.email, text });
};

module.exports = logActivity;
