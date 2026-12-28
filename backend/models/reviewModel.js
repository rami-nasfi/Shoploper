const mongoose = require("mongoose");

// Written by a customer whose order was delivered. It stays hidden until the merchant publishes it.
let reviewSchema = new mongoose.Schema(
  {
    storeID: { type: mongoose.Schema.ObjectId, ref: "store", required: true, index: true },
    productID: { type: mongoose.Schema.ObjectId, ref: "product", required: true },
    orderID: { type: mongoose.Schema.ObjectId, ref: "order", required: true },
    name: { type: String, trim: true, required: [true, "Name is required"], maxlength: [60, "Name is too long"] },
    stars: { type: Number, required: [true, "Choose the stars"], min: [1, "Choose the stars"], max: [5, "Choose the stars"] },
    text: { type: String, trim: true, required: [true, "Write your review"], maxlength: [1000, "Your review is too long"] },
    published: { type: Boolean, default: false },
  },
  { timestamps: true }
);
// One review for each product of an order
reviewSchema.index({ orderID: 1, productID: 1 }, { unique: true });

const Review = mongoose.model("review", reviewSchema);

module.exports = Review;
