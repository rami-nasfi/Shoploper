const mongoose = require("mongoose");

//schema
let customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true },
    email: { type: String, required: [true, "Email is required"], trim: true, lowercase: true, match: [/^\S+@\S+\.\S+$/, "Email is invalid"] },
    phone: { type: String, trim: true },
    storeID: { type: mongoose.Schema.ObjectId, ref: "store", required: true, index: true },
  },
  { timestamps: true }
);

//model
const Customer = mongoose.model("customer", customerSchema);

module.exports = Customer;
