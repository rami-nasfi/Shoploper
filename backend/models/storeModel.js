const mongoose = require("mongoose");

//schema
let storeSchema = new mongoose.Schema(
  {
    // The name is also the address of the public shop: /store/my-shop
    name: { type: String, required: true, trim: true },
    userID: { type: mongoose.Schema.ObjectId, ref: "user", required: true, index: true },
  },
  { timestamps: true }
);

// "My-Shop" and "my-shop" are the same address
storeSchema.index({ name: 1 }, { unique: true, collation: { locale: "en", strength: 2 } });

storeSchema.statics.findByName = function (name) {
  return this.findOne({ name: String(name) }).collation({ locale: "en", strength: 2 });
};

//model
const Store = mongoose.model("store", storeSchema);

module.exports = Store;
