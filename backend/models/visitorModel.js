const mongoose = require("mongoose");

// One browser on one day. visitorID is a random number that the browser changes every day:
// no name, phone or IP address is kept.
let visitorSchema = new mongoose.Schema(
  {
    storeID: { type: mongoose.Schema.ObjectId, ref: "store", required: true },
    day: { type: String, required: true }, // "2026-12-28", in UTC
    visitorID: { type: String, required: true },
    source: { type: String, default: "" },
    device: { type: String, enum: ["phone", "computer"], default: "computer" },
    returning: { type: Boolean, default: false },
    views: { type: Number, default: 0 },
    products: [{ type: mongoose.Schema.ObjectId, ref: "product" }],
    checkout: { type: Boolean, default: false },
    ordered: { type: Boolean, default: false },
  },
  { timestamps: true }
);
visitorSchema.index({ storeID: 1, day: 1, visitorID: 1 }, { unique: true });
// The longest period on the page is 90 days, compared with the 90 before
visitorSchema.index({ createdAt: 1 }, { expireAfterSeconds: 190 * 24 * 60 * 60 });

const Visitor = mongoose.model("visitor", visitorSchema);

module.exports = Visitor;
