const mongoose = require("mongoose");
const { COUNTRIES, getCountry } = require("../utils/countries");

//schema
let storeSchema = new mongoose.Schema(
  {
    // The name is also the address of the public shop: /store/my-shop
    name: { type: String, required: true, trim: true },
    userID: { type: mongoose.Schema.ObjectId, ref: "user", required: true, index: true },
    description: { type: String, trim: true, maxlength: [160, "The description cannot be longer than 160 characters"], default: "" },
    // The country gives the currency, the phone format and the mobile money names
    country: { type: String, enum: { values: ["", ...COUNTRIES.map(({ code }) => code)], message: "Choose a country" }, default: "" },
    whatsapp: { type: String, default: "" },
    cashOnDelivery: { type: Boolean, default: true },
    mobileMoney: {
      enabled: { type: Boolean, default: false },
      operator: { type: String, default: "" },
      number: { type: String, default: "" },
      holder: { type: String, trim: true, maxlength: [80, "The account name is too long"], default: "" },
    },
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

//model
const Store = mongoose.model("store", storeSchema);

module.exports = Store;
