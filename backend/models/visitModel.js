const mongoose = require("mongoose");

// One document for each store and each day, instead of one for each visit.
// Nothing about the visitor is saved.
let visitSchema = new mongoose.Schema({
  storeID: { type: mongoose.Schema.ObjectId, ref: "store", required: true },
  day: { type: String, required: true }, // "2026-12-28", in UTC
  visitors: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
});
visitSchema.index({ storeID: 1, day: 1 }, { unique: true });

const Visit = mongoose.model("visit", visitSchema);

module.exports = Visit;
