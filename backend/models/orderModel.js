const mongoose = require("mongoose");

const ORDER_STATUS = ["Pending", "Paid", "Shipped", "Delivered", "Cancelled"];

// The name and price are copied, so an old order does not change when the product does
let itemSchema = new mongoose.Schema(
  {
    productID: { type: mongoose.Schema.ObjectId, ref: "product", required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: [1, "Quantity must be at least 1"] },
  },
  { _id: false }
);

//schema
let orderSchema = new mongoose.Schema(
  {
    customerID: { type: mongoose.Schema.ObjectId, ref: "customer", required: true },
    // Kept with the order, so it can be searched and survives if the customer is deleted
    customerName: { type: String, required: true },
    storeID: { type: mongoose.Schema.ObjectId, ref: "store", required: true, index: true },
    // A short code that the customer can give on the phone
    reference: String,
    phone: String,
    address: String,
    note: String,
    items: [itemSchema],
    total: { type: Number, required: true },
    // Kept with the order, like the prices
    currency: { type: String, default: "USD" },
    // Empty for an order written by the team
    paymentMethod: { type: String, enum: ["", "cash", "mobile_money"], default: "" },
    paymentOperator: String,
    paymentReference: String,
    source: { type: String, enum: ["admin", "shop"], default: "admin" },
    status: { type: String, enum: { values: ORDER_STATUS, message: "Invalid status" }, default: "Pending" },
  },
  { timestamps: true }
);

// Money that was received. With cash on delivery, a shipped order is not paid yet.
orderSchema.statics.PAID = {
  $or: [{ status: { $in: ["Paid", "Delivered"] } }, { status: "Shipped", paymentMethod: { $ne: "cash" } }],
};

//model
const Order = mongoose.model("order", orderSchema);

module.exports = Order;
