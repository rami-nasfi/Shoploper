const Product = require("../models/productModel");
const cloudinary = require("../utils/cloudinary");
const HttpError = require("../utils/httpError");
const { getStoreFor, getRights } = require("../utils/storeAccess");
const { MEMBER } = require("../utils/rights");
const { findCategory } = require("./categoryController");
const { readListQuery, countPages } = require("../utils/pagination");

// Finds a product and checks that the user can use its store
const findProduct = async (user, id, right) => {
  const product = await Product.findById(id);
  if (!product) throw new HttpError(404, "Product not found");
  await getStoreFor(user, product.storeID, right);
  return product;
};

// A product can only use a category of its own store
const checkCategory = async (user, categoryID, storeID) => {
  const category = await findCategory(user, categoryID, "products");
  if (String(category.storeID) !== String(storeID)) throw new HttpError(400, "This category is from another store");
};

// The form sends text only: an empty number is "", and the lists are sent as JSON
const toNumber = (value) => (value === undefined || value === "" || value === "null" ? null : value);
const toList = (value) => {
  try {
    return JSON.parse(value || "[]");
  } catch (error) {
    throw new HttpError(400, "One of the lists is invalid");
  }
};

const readFields = ({ name, summary, description, status, categoryID, price, comparePrice, cost, stock, benefits, faq, options }) => ({
  name,
  summary,
  description,
  status,
  categoryID,
  price,
  comparePrice: toNumber(comparePrice),
  cost: toNumber(cost),
  stock: toNumber(stock),
  benefits: toList(benefits).slice(0, 12),
  faq: toList(faq).slice(0, 20),
  options: toList(options).slice(0, 2),
});

const uploadImages = async (files = []) => {
  const results = await Promise.all(files.map((file) => cloudinary.uploader.upload(file.path)));
  return results.map((result) => result.secure_url);
};

// Display the products of a store
const getAllProducts = async (req, res) => {
  const store = await getStoreFor(req.user, req.query.storeID, MEMBER);
  const canSeeCost = getRights(req.user, store).includes("products");
  const { perPage, skip, search, status } = readListQuery(req.query);

  const condition = { storeID: store.id, name: search };
  if (status) condition.status = status;
  const [total, products] = await Promise.all([
    Product.countDocuments(condition),
    Product.find(condition).sort({ createdAt: -1 }).skip(skip).limit(perPage).select(canSeeCost ? "" : "-cost").populate("categoryID"),
  ]);
  res.send({ products, totalPages: countPages(total, perPage) });
};

// Display one product
const getOneProduct = async (req, res) => {
  res.send(await findProduct(req.user, req.params.id, "products"));
};

// Create new product with image upload
const createProduct = async (req, res) => {
  const store = await getStoreFor(req.user, req.body.storeID, "products");
  const fields = readFields(req.body);
  const product = new Product({ ...fields, storeID: store.id });
  await product.validate();
  await checkCategory(req.user, fields.categoryID, store.id);
  product.images = await uploadImages(req.files);
  await product.save();
  res.status(201).send({ message: "Product created successfully", product });
};

// Update product
const updateProduct = async (req, res) => {
  const product = await findProduct(req.user, req.params.id, "products");
  const fields = readFields(req.body);
  product.set(fields);
  await product.validate();
  await checkCategory(req.user, fields.categoryID, product.storeID);

  // The order of the photos: the address of an old one, or "new" for the next uploaded one.
  // Only images that the product already has can be kept.
  const uploaded = await uploadImages(req.files);
  product.images = toList(req.body.imageOrder)
    .map((image) => (image === "new" ? uploaded.shift() : product.images.find((url) => url === image)))
    .filter(Boolean);
  await product.save();
  res.send({ message: "Product updated successfully!", product });
};

// Show or hide a product, from the list
const updateStatus = async (req, res) => {
  const product = await findProduct(req.user, req.params.id, "products");
  product.status = req.body.status;
  await product.save();
  res.send(product);
};

// Delete product
const deleteProduct = async (req, res) => {
  const product = await findProduct(req.user, req.params.id, "products");
  await product.deleteOne();
  res.send({ message: "Product deleted" });
};

module.exports = { getAllProducts, createProduct, deleteProduct, updateProduct, updateStatus, getOneProduct };
