const Category = require("../models/categoryModel");
const Product = require("../models/productModel");
const cloudinary = require("../utils/cloudinary");
const HttpError = require("../utils/httpError");
const { getStoreFor } = require("../utils/storeAccess");
const { MEMBER } = require("../utils/rights");
const { readListQuery, countPages } = require("../utils/pagination");

// Finds a category and checks that the user can use its store
const findCategory = async (user, id, right) => {
  const category = await Category.findById(id);
  if (!category) throw new HttpError(404, "Category not found");
  await getStoreFor(user, category.storeID, right);
  return category;
};

// The parent is optional and must be another category of the same store
const checkParent = async (parentID, storeID, ownID) => {
  if (!parentID || parentID === "0") return null;
  const parent = await Category.findOne({ _id: parentID, storeID });
  if (!parent || parent.id === ownID) throw new HttpError(400, "Invalid parent category");
  return parent.id;
};

// Display the categories of a store
const getAllCategories = async (req, res) => {
  const store = await getStoreFor(req.user, req.query.storeID, MEMBER);
  const { perPage, skip, search, status } = readListQuery(req.query);

  const condition = { storeID: store.id, name: search };
  if (status) condition.status = status;
  const [total, categories] = await Promise.all([
    Category.countDocuments(condition),
    Category.find(condition).sort({ createdAt: -1 }).skip(skip).limit(perPage).populate("categoryID"),
  ]);
  res.send({ categories, totalPages: countPages(total, perPage) });
};

//display all, for the select inputs
const getAllCat = async (req, res) => {
  const store = await getStoreFor(req.user, req.params.storeID, MEMBER);
  res.send({ categories: await Category.find({ storeID: store.id }).sort({ name: 1 }) });
};

//display one category
const getOneCategory = async (req, res) => {
  res.send(await findCategory(req.user, req.params.id, MEMBER));
};

//Create new Category
const createCategory = async (req, res) => {
  const store = await getStoreFor(req.user, req.body.storeID, "products");
  const { name, status } = req.body;
  const category = new Category({ name, status, storeID: store.id });
  category.categoryID = await checkParent(req.body.categoryID, store.id);
  await category.validate();
  if (req.file) category.image = (await cloudinary.uploader.upload(req.file.path)).secure_url;
  await category.save();
  res.status(201).send(category);
};

//Update category
const updateCategory = async (req, res) => {
  const category = await findCategory(req.user, req.params.id, "products");
  const { name, status } = req.body;
  category.set({ name, status });
  category.categoryID = await checkParent(req.body.categoryID, category.storeID, category.id);
  await category.validate();
  if (req.file) category.image = (await cloudinary.uploader.upload(req.file.path)).secure_url;
  await category.save();
  res.send(category);
};

//Delete category
const deleteCategory = async (req, res) => {
  const category = await findCategory(req.user, req.params.id, "products");
  if (await Product.exists({ categoryID: category.id })) {
    throw new HttpError(409, "Move or delete the products of this category first");
  }
  await Category.updateMany({ categoryID: category.id }, { categoryID: null });
  await category.deleteOne();
  res.send({ message: "Category deleted" });
};

module.exports = { getAllCategories, createCategory, deleteCategory, updateCategory, getOneCategory, getAllCat, findCategory };
