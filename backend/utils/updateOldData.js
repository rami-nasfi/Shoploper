const addStoreToProducts = require("./addStoreToProducts");
const Order = require("../models/orderModel");
const Theme = require("../models/themeModel");
const User = require("../models/userModel");

const THEMES = { classic: "marche", elegant: "eclat", bold: "volt" };
const RIGHTS = { statistics: ["analytics"], shop: ["design", "settings"] };

// Changes the documents saved by an older version. It does nothing once they are all changed.
// "collection" is used because the old values are no longer valid in the models.
const updateOldData = async () => {
  try {
    await addStoreToProducts();
    for (const [oldName, newName] of Object.entries(THEMES)) {
      await Theme.collection.updateMany({ style: oldName }, { $set: { style: newName } });
    }
    for (const [oldRight, newRights] of Object.entries(RIGHTS)) {
      await User.collection.updateMany({ rights: oldRight }, { $addToSet: { rights: { $each: newRights } } });
      await User.collection.updateMany({ rights: oldRight }, { $pull: { rights: oldRight } });
    }
    // "Paid" was a status, now an order can be paid before or after the delivery
    await Order.collection.updateMany({ status: "Paid" }, { $set: { status: "Confirmed", paid: true } });
  } catch (error) {
    console.error("Error updating the old data:", error.message);
  }
};

module.exports = updateOldData;
