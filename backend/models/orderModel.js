const mongoose = require("mongoose");

const ORDER_STATUS = ["Pending", "Paid", "Shipped", "Cancelled"];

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
    items: [itemSchema],
    total: { type: Number, required: true },
    status: { type: String, enum: { values: ORDER_STATUS, message: "Invalid status" }, default: "Pending" },
  },
  { timestamps: true }
);

//model
const Order = mongoose.model("order", orderSchema);

module.exports = Order;
