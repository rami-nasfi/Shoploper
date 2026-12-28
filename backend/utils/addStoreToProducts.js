const Product = require("../models/productModel");
const Category = require("../models/categoryModel");

// The first products had no storeID, only the one of their category.
// This copies it to them. It changes nothing once every product has one.
const addStoreToProducts = async () => {
  try {
    const categoryIDs = await Product.find({ storeID: null }).distinct("categoryID");
    const categories = await Category.find({ _id: { $in: categoryIDs }, storeID: { $ne: null } });
    for (const category of categories) {
      await Product.updateMany({ categoryID: category.id, storeID: null }, { storeID: category.storeID });
    }
  } catch (error) {
    console.error("Error adding the store to the products:", error.message);
  }
};

module.exports = addStoreToProducts;
