const mongoose = require("mongoose");

//schema
let productSchema = new mongoose.Schema(
  {
    images: [String],
    name: { type: String, required: [true, "Name is required"], trim: true },
    price: { type: Number, required: [true, "Price is required"], min: [0, "Price cannot be negative"] },
    status: { type: String, enum: { values: ["Active", "Inactive"], message: "Choose a status" }, default: "Active" },
    storeID: { type: mongoose.Schema.ObjectId, ref: "store", required: [true, "Store is required"], index: true },
    categoryID: { type: mongoose.Schema.ObjectId, ref: "category", required: [true, "Category is required"] },
  },
  { timestamps: true }
);

//model
const Product = mongoose.model("product", productSchema);

module.exports = Product;
