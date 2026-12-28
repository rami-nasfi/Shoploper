const mongoose = require("mongoose");
const Product = require("../models/productModel");
const HttpError = require("./httpError");

const MAX_LINES = 50;
const MAX_QUANTITY = 999;

const checkQuantity = (value) => {
  const quantity = Number(value);
  if (!Number.isInteger(quantity) || quantity < 1) throw new HttpError(400, "Quantity must be at least 1");
  if (quantity > MAX_QUANTITY) throw new HttpError(400, `Quantity cannot be more than ${MAX_QUANTITY}`);
  return quantity;
};

// The client sends only product ids and quantities: names and prices come from
// the database, so nobody can change a price from the browser.
// condition says which products can be used. missing has the ids that were not found.
const readItems = async (lines, condition) => {
  if (!Array.isArray(lines) || lines.length === 0) throw new HttpError(400, "Add at least one product");
  if (lines.length > MAX_LINES) throw new HttpError(400, `An order cannot have more than ${MAX_LINES} products`);

  const wanted = lines.map((line) => ({ id: String(line?.productID), quantity: checkQuantity(line?.quantity) }));
  const ids = wanted.map(({ id }) => id).filter((id) => mongoose.isValidObjectId(id));
  const products = await Product.find({ $and: [condition, { _id: { $in: ids } }] });

  const items = [];
  const missing = [];
  for (const { id, quantity } of wanted) {
    const product = products.find((item) => item.id === id);
    if (product) items.push({ productID: product.id, name: product.name, price: product.price, image: product.images[0], quantity });
    else missing.push(id);
  }
  return { items, missing };
};

// Prices are added in the smallest coin to avoid rounding errors like 0.1 + 0.2
const calculateTotal = (items, decimals) => {
  const factor = 10 ** decimals;
  return items.reduce((sum, item) => sum + Math.round(item.price * factor) * item.quantity, 0) / factor;
};

module.exports = { readItems, calculateTotal };
