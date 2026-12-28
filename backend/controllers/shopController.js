const Store = require("../models/storeModel");
const Category = require("../models/categoryModel");
const Product = require("../models/productModel");
const Theme = require("../models/themeModel");
const HttpError = require("../utils/httpError");
const { readListQuery, countPages } = require("../utils/pagination");

// These routes are public: they send only what a visitor needs, and only active items
const CATEGORY_FIELDS = "name image";
const PRODUCT_FIELDS = "name price images categoryID";

const findStore = async (name) => {
  const store = await Store.findByName(name);
  if (!store) throw new HttpError(404, "This store does not exist");
  return store;
};

// The products of a hidden category are hidden too
const visibleProducts = async (storeID) => {
  const categoryIDs = await Category.find({ storeID, status: "Active" }).distinct("_id");
  return { storeID, status: "Active", categoryID: { $in: categoryIDs } };
};

//name, menu and categories of the shop
const getShop = async (req, res) => {
  const store = await findStore(req.params.name);
  const [theme, categories] = await Promise.all([
    Theme.findOne({ storeID: store.id }),
    Category.find({ storeID: store.id, status: "Active" }).select(CATEGORY_FIELDS).sort({ name: 1 }),
  ]);
  const menu = (theme?.nav || []).map(({ index, text, link }) => ({ index, text, link }));
  res.send({ name: store.name, menu, categories });
};

//products of the shop, all or only one category
const getShopProducts = async (req, res) => {
  const store = await findStore(req.params.name);
  const { perPage, skip, search } = readListQuery(req.query);

  const condition = { $and: [await visibleProducts(store.id), { name: search }] };
  if (req.query.category) condition.$and.push({ categoryID: String(req.query.category) });
  const [total, products] = await Promise.all([
    Product.countDocuments(condition),
    Product.find(condition).select(PRODUCT_FIELDS).sort({ createdAt: -1 }).skip(skip).limit(perPage).populate("categoryID", "name"),
  ]);
  res.send({ products, totalPages: countPages(total, perPage) });
};

//one product of the shop
const getShopProduct = async (req, res) => {
  const store = await findStore(req.params.name);
  const product = await Product.findOne({ $and: [await visibleProducts(store.id), { _id: req.params.id }] })
    .select(PRODUCT_FIELDS)
    .populate("categoryID", "name");
  if (!product) throw new HttpError(404, "Product not found");
  res.send(product);
};

module.exports = { getShop, getShopProducts, getShopProduct };
