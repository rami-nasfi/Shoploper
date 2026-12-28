const mongoose = require("mongoose");

// What can come after each status. An order that is cancelled or returned is closed.
const NEXT_STATUS = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Shipped", "Cancelled"],
  Shipped: ["Delivered", "Returned"],
  Delivered: ["Returned"],
  Cancelled: [],
  Returned: [],
};
const ORDER_STATUS = Object.keys(NEXT_STATUS);
const CLOSED_STATUS = ["Cancelled", "Returned"];

// The name and price are copied, so an old order does not change when the product does
let itemSchema = new mongoose.Schema(
  {
    productID: { type: mongoose.Schema.ObjectId, ref: "product", required: true },
    name: { type: String, required: true },
    options: [String],
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: [1, "Quantity must be at least 1"] },
    discount: { type: Number, default: 0 },
  },
  { _id: false }
);

//schema
let orderSchema = new mongoose.Schema(
  {
    number: { type: Number, required: true },
    customerID: { type: mongoose.Schema.ObjectId, ref: "customer", required: true },
    // Kept with the order, so it can be searched and survives if the customer is deleted
    customerName: { type: String, required: true },
    storeID: { type: mongoose.Schema.ObjectId, ref: "store", required: true, index: true },
    phone: String,
    address: String,
    note: String,
    items: [itemSchema],
    code: String,
    codeDiscount: { type: Number, default: 0 },
    // The delivery fee is part of the total. The zone is copied, like the prices.
    zone: String,
    deliveryFee: { type: Number, default: 0 },
    total: { type: Number, required: true },
    // Kept with the order, like the prices
    currency: { type: String, default: "USD" },
    status: { type: String, enum: { values: ORDER_STATUS, message: "Invalid status" }, default: "Pending" },
    paid: { type: Boolean, default: false },
    paymentMethod: { type: String, enum: ["", "cash", "mobile_money"], default: "" },
    paymentOperator: String,
    paymentReference: String,
    // Where the visitor came from, for example "facebook / december"
    source: { type: String, default: "" },
    fromShop: { type: Boolean, default: false },
  },
  { timestamps: true }
);
orderSchema.index({ storeID: 1, createdAt: -1 });

//model
const Order = mongoose.model("order", orderSchema);

module.exports = Order;
module.exports.NEXT_STATUS = NEXT_STATUS;
module.exports.CLOSED_STATUS = CLOSED_STATUS;
