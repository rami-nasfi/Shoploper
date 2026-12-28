const mongoose = require("mongoose");

const text = (label, max) => ({ type: String, trim: true, maxlength: [max, `${label} is too long`], default: "" });

//schema
let productSchema = new mongoose.Schema(
  {
    images: [String],
    name: { type: String, required: [true, "Name is required"], trim: true, maxlength: [120, "Name is too long"] },
    summary: text("Short promise", 200),
    description: text("Description", 8000),
    price: { type: Number, required: [true, "Price is required"], min: [0, "Price cannot be negative"] },
    // The old price, crossed out in the shop
    comparePrice: { type: Number, min: [0, "Old price cannot be negative"], default: null },
    // Only for the merchant, never sent to the shop
    cost: { type: Number, min: [0, "Cost cannot be negative"], default: null },
    // null means that the stock is not counted
    stock: { type: Number, min: [0, "Stock cannot be negative"], default: null },
    benefits: [{ _id: false, title: text("Benefit", 120), text: text("Benefit", 400) }],
    faq: [{ _id: false, question: text("Question", 200), answer: text("Answer", 1000) }],
    // For example { name: "Color", values: ["Red", "Blue"] }
    options: [{ _id: false, name: text("Choice name", 40), values: [{ type: String, trim: true, maxlength: [40, "A choice is too long"] }] }],
    status: { type: String, enum: { values: ["Active", "Inactive"], message: "Choose a status" }, default: "Active" },
    storeID: { type: mongoose.Schema.ObjectId, ref: "store", required: [true, "Store is required"], index: true },
    categoryID: { type: mongoose.Schema.ObjectId, ref: "category", required: [true, "Category is required"] },
  },
  { timestamps: true }
);

//model
const Product = mongoose.model("product", productSchema);

module.exports = Product;
