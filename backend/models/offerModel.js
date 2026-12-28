const mongoose = require("mongoose");

const percent = { type: Number, min: [0, "A discount cannot be negative"], max: [90, "A discount cannot be more than 90 %"] };
const quantity = { type: Number, min: [1, "A quantity must be at least 1"], max: [99, "A quantity cannot be more than 99"] };

//schema
let offerSchema = new mongoose.Schema(
  {
    storeID: { type: mongoose.Schema.ObjectId, ref: "store", required: true, index: true },
    type: { type: String, required: true, enum: { values: ["packs", "bogo", "flash", "delivery"], message: "Unknown offer" } },
    active: { type: Boolean, default: true },
    // Without a product, the offer is for all of them
    productID: { type: mongoose.Schema.ObjectId, ref: "product", default: null },
    // packs: the more they buy, the less each one costs
    tiers: [{ _id: false, quantity: { ...quantity, required: true }, percent: { ...percent, required: true }, label: { type: String, trim: true, maxlength: 40 } }],
    popular: Number,
    // bogo: buy 2, get 1 free
    buy: quantity,
    free: quantity,
    // flash: a discount until a date
    percent,
    endsAt: Date,
    // delivery: free above this amount
    minimum: { type: Number, min: [0, "The amount cannot be negative"] },
  },
  { timestamps: true }
);

const need = {
  packs: ({ tiers }) => tiers.length > 0 || "Fill in at least one pack",
  bogo: ({ buy, free }) => Boolean(buy && free) || "Fill in both quantities",
  flash: ({ percent: value, endsAt }) => Boolean(value && endsAt) || "Fill in the discount and the end date",
  delivery: ({ minimum }) => minimum != null || "Fill in the amount",
};
offerSchema.pre("validate", function () {
  const result = need[this.type]?.(this);
  if (typeof result === "string") this.invalidate("type", result);
});

const Offer = mongoose.model("offer", offerSchema);

module.exports = Offer;
