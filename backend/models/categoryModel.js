const mongoose = require("mongoose");

//schema
let categorySchema = new mongoose.Schema(
  {
    image: String,
    name: { type: String, required: [true, "Name is required"], trim: true },
    status: { type: String, enum: { values: ["Active", "Inactive"], message: "Choose a status" }, default: "Active" },
    categoryID: { type: mongoose.Schema.ObjectId, ref: "category", required: false },
    storeID: { type: mongoose.Schema.ObjectId, ref: "store", required: [true, "Store is required"], index: true },
  },
  { timestamps: true }
);

//model
const Category = mongoose.model("category", categorySchema);

module.exports = Category;
