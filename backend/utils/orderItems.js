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

// The customer must choose one value of each choice, for example ["Red", "L"]
const hasValidOptions = (product, chosen) =>
  chosen.length === product.options.length && product.options.every(({ values }, index) => values.includes(chosen[index]));

// The client sends only product ids, choices and quantities: names and prices come from
// the database, so nobody can change a price from the browser.
// condition says which products can be used. missing has the lines that cannot be ordered.
const readItems = async (lines, condition, { needOptions = true } = {}) => {
  if (!Array.isArray(lines) || lines.length === 0) throw new HttpError(400, "Add at least one product");
  if (lines.length > MAX_LINES) throw new HttpError(400, `An order cannot have more than ${MAX_LINES} products`);

  const wanted = lines.map((line) => ({
    productID: String(line?.productID),
    options: Array.isArray(line?.options) ? line.options.map(String) : [],
    quantity: checkQuantity(line?.quantity),
  }));
  const ids = wanted.map(({ productID }) => productID).filter((id) => mongoose.isValidObjectId(id));
  const products = await Product.find({ $and: [condition, { _id: { $in: ids } }] });

  const items = [];
  const missing = [];
  for (const line of wanted) {
    const product = products.find(({ id }) => id === line.productID);
    if (!product || (needOptions && !hasValidOptions(product, line.options))) missing.push(line);
    else items.push({ ...line, name: product.name, price: product.price, image: product.images[0] });
  }

  // Two lines can be the same product in two colors: the stock is for both
  const soldOut = products.find(({ id, stock }) => {
    const quantity = items.filter(({ productID }) => productID === id).reduce((sum, item) => sum + item.quantity, 0);
    return stock !== null && quantity > stock;
  });
  const problem = soldOut && (soldOut.stock ? `Only ${soldOut.stock} left of ${soldOut.name}` : `${soldOut.name} is sold out`);
  return { items, missing, problem: problem || null };
};

// Puts products back in the stock. A stock that is not counted stays null.
const returnStock = async (items) => {
  for (const { productID, quantity } of items) {
    await Product.updateOne({ _id: productID, stock: { $ne: null } }, { $inc: { stock: quantity } });
  }
};

// The condition and the change are one operation in MongoDB, so two customers
// at the same time cannot both take the last piece
const takeStock = async (items) => {
  const taken = [];
  for (const item of items) {
    const { matchedCount } = await Product.updateOne({ _id: item.productID, stock: { $gte: item.quantity } }, { $inc: { stock: -item.quantity } });
    if (matchedCount) taken.push(item);
    else if (!(await Product.exists({ _id: item.productID, stock: null }))) {
      await returnStock(taken);
      throw new HttpError(409, `${item.name} was just sold out, please check your cart`);
    }
  }
};

module.exports = { readItems, takeStock, returnStock };
