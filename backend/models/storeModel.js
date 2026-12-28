const mongoose = require("mongoose");
const { COUNTRIES, getCountry } = require("../utils/countries");

//schema
let storeSchema = new mongoose.Schema(
  {
    // The name is also the address of the public shop: /store/my-shop
    name: { type: String, required: true, trim: true },
    userID: { type: mongoose.Schema.ObjectId, ref: "user", required: true, index: true },
    isOpen: { type: Boolean, default: true },
    // Set by the admin of the platform when he suspends the owner
    suspended: { type: Boolean, default: false },
    // The country gives the currency, the phone format and the mobile money names
    country: { type: String, enum: { values: ["", ...COUNTRIES.map(({ code }) => code)], message: "Choose a country" }, default: "" },
    whatsapp: { type: String, default: "" },
    cashOnDelivery: { type: Boolean, default: true },
    // The mobile money accounts that receive the payments
    accounts: [
      {
        _id: false,
        operator: { type: String, required: true },
        number: { type: String, required: true },
        holder: { type: String, trim: true, required: [true, "Write the name of each mobile money account"], maxlength: [80, "The account name is too long"] },
      },
    ],
    // Where the merchant delivers. Without a zone, the delivery is free.
    zones: [
      {
        name: { type: String, trim: true, required: [true, "Write the name of the delivery zone"], maxlength: [60, "The name of the zone is too long"] },
        fee: { type: Number, required: [true, "Write the delivery fee"], min: [0, "The delivery fee cannot be negative"] },
        delay: { type: String, trim: true, maxlength: [30, "The delay is too long"], default: "" },
      },
    ],
    policy: { type: String, trim: true, maxlength: [4000, "The policy is too long"], default: "" },
    // Gives each order its number: the first one is 1001
    orderCount: { type: Number, default: 0 },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

storeSchema.virtual("currency").get(function () {
  return getCountry(this.country).currency;
});
storeSchema.virtual("decimals").get(function () {
  return getCountry(this.country).decimals;
});

// "My-Shop" and "my-shop" are the same address
storeSchema.index({ name: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });

storeSchema.statics.findByName = function (name) {
  return this.findOne({ name: String(name) }).collation({ locale: "en", strength: 2 });
};

// $inc is atomic: two orders at the same time cannot get the same number
storeSchema.statics.nextOrderNumber = async function (storeID) {
  const { orderCount } = await this.findByIdAndUpdate(storeID, { $inc: { orderCount: 1 } }, { new: true });
  return 1000 + orderCount;
};

//model
const Store = mongoose.model("store", storeSchema);

module.exports = Store;
