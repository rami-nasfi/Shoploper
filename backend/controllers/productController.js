const Product = require("../models/productModel");
const cloudinary = require("../utils/cloudinary");
const HttpError = require("../utils/httpError");
const { getStoreFor } = require("../utils/storeAccess");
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

const uploadImages = async (files = []) => {
  const results = await Promise.all(files.map((file) => cloudinary.uploader.upload(file.path)));
  return results.map((result) => result.secure_url);
};

// Display the products of a store
const getAllProducts = async (req, res) => {
  const store = await getStoreFor(req.user, req.query.storeID, MEMBER);
  const { perPage, skip, search, status } = readListQuery(req.query);

  const condition = { storeID: store.id, name: search };
  if (status) condition.status = status;
  const [total, products] = await Promise.all([
    Product.countDocuments(condition),
    Product.find(condition).sort({ createdAt: -1 }).skip(skip).limit(perPage).populate("categoryID"),
  ]);
  res.send({ products, totalPages: countPages(total, perPage) });
};

// Display one product
const getOneProduct = async (req, res) => {
  res.send(await findProduct(req.user, req.params.id, MEMBER));
};

// Create new product with image upload
const createProduct = async (req, res) => {
  const store = await getStoreFor(req.user, req.body.storeID, "products");
  const { name, status, categoryID, price } = req.body;
  const product = new Product({ name, status, categoryID, price, storeID: store.id });
  await product.validate();
  await checkCategory(req.user, categoryID, store.id);
  product.images = await uploadImages(req.files);
  await product.save();
  res.status(201).send({ message: "Product created successfully", product });
};

// Update product
const updateProduct = async (req, res) => {
  const product = await findProduct(req.user, req.params.id, "products");
  const { name, status, categoryID, price } = req.body;
  product.set({ name, status, categoryID, price });
  await product.validate();
  await checkCategory(req.user, categoryID, product.storeID);

  // Only images that the product already has can be kept
  const keptImages = [].concat(req.body.images || []).filter((url) => product.images.includes(url));
  product.images = [...keptImages, ...(await uploadImages(req.files))];
  await product.save();
  res.send({ message: "Product updated successfully!", product });
};

// Delete product
const deleteProduct = async (req, res) => {
  const product = await findProduct(req.user, req.params.id, "products");
  await product.deleteOne();
  res.send({ message: "Product deleted" });
};

module.exports = { getAllProducts, createProduct, deleteProduct, updateProduct, getOneProduct };
