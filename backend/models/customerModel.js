const mongoose = require("mongoose");

//schema
let customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true },
    email: { type: String, trim: true, lowercase: true, match: [/^\S+@\S+\.\S+$/, "Email is invalid"] },
    phone: { type: String, trim: true },
    storeID: { type: mongoose.Schema.ObjectId, ref: "store", required: true, index: true },
  },
  { timestamps: true }
);

// A visitor who orders gives a phone number, not always an email
customerSchema.pre("validate", function () {
  if (!this.email && !this.phone) this.invalidate("email", "Email or phone is required");
});
customerSchema.index({ storeID: 1, phone: 1 });

//model
const Customer = mongoose.model("customer", customerSchema);

module.exports = Customer;
