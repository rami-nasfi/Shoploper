const mongoose = require("mongoose");

// What the staff did, shown to the owner
let activitySchema = new mongoose.Schema(
  {
    storeID: { type: mongoose.Schema.ObjectId, ref: "store", required: true, index: true },
    userName: { type: String, required: true },
    text: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const Activity = mongoose.model("activity", activitySchema);

module.exports = Activity;
