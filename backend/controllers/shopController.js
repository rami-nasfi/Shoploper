const Store = require("../models/storeModel");
const Category = require("../models/categoryModel");
const Offer = require("../models/offerModel");
const Product = require("../models/productModel");
const Review = require("../models/reviewModel");
const Theme = require("../models/themeModel");
const HttpError = require("../utils/httpError");
const { getCountry } = require("../utils/countries");
const { isRunning, isFor, priceCart } = require("../utils/pricing");
const { readListQuery, countPages } = require("../utils/pagination");

// These routes are public: they send only what a visitor needs, and only active items
const CATEGORY_FIELDS = "name image";
const PRODUCT_FIELDS = "name summary price comparePrice stock images categoryID";
const DETAIL_FIELDS = `${PRODUCT_FIELDS} description benefits faq options`;

const findStore = async (name) => {
  const store = await Store.findByName(name);
  if (!store || store.suspended) throw new HttpError(404, "This store does not exist");
  return store;
};

// The products of a hidden category are hidden too
const visibleProducts = async (storeID) => {
  const categoryIDs = await Category.find({ storeID, status: "Active" }).distinct("_id");
  return { storeID, status: "Active", categoryID: { $in: categoryIDs } };
};

const getActiveOffers = async (storeID) => (await Offer.find({ storeID, active: true })).filter((offer) => isRunning(offer, new Date()));

// Adds the price of the flash sale. The number of pieces is private: the shop only learns if there are few or none.
const toShopProduct = (product, offers, decimals) => {
  const { stock, ...data } = product.toObject();
  const flash = offers.filter((offer) => offer.type === "flash" && isFor(offer, product.id));
  const { total } = priceCart({ items: [{ productID: product.id, price: product.price, quantity: 1 }], offers: flash, decimals });
  const onSale = total < product.price;
  return {
    ...data,
    price: total,
    comparePrice: onSale ? product.price : product.comparePrice > product.price ? product.comparePrice : null,
    saleEndsAt: onSale ? flash.map(({ endsAt }) => endsAt).sort((a, b) => a - b)[0] : null,
    soldOut: stock === 0,
    left: stock !== null && stock > 0 && stock <= 5 ? stock : null,
  };
};

//name, look, menu, categories and ways to pay of the shop
const getShop = async (req, res) => {
  const store = await findStore(req.params.name);
  const [theme, categories] = await Promise.all([
    Theme.findOne({ storeID: store.id }),
    Category.find({ storeID: store.id, status: "Active" }).select(CATEGORY_FIELDS).sort({ name: 1 }),
  ]);
  // A store that has not saved a design gets the default one
  const { _id, storeID, createdAt, updatedAt, __v, ...design } = (theme || new Theme({ storeID: store.id })).toObject();
  res.send({
    name: store.name,
    isOpen: store.isOpen,
    currency: store.currency,
    dial: getCountry(store.country).dial,
    whatsapp: store.whatsapp,
    cashOnDelivery: store.cashOnDelivery,
    accounts: store.accounts,
    zones: store.zones,
    policy: store.policy,
    design,
    categories,
  });
};

//products of the shop, all or only one category
const getShopProducts = async (req, res) => {
  const store = await findStore(req.params.name);
  const { perPage, skip, search } = readListQuery(req.query);

  const condition = { $and: [await visibleProducts(store.id), { name: search }] };
  if (req.query.category) condition.$and.push({ categoryID: String(req.query.category) });
  const [total, products, offers] = await Promise.all([
    Product.countDocuments(condition),
    Product.find(condition).select(PRODUCT_FIELDS).sort({ createdAt: -1 }).skip(skip).limit(perPage).populate("categoryID", "name"),
    getActiveOffers(store.id),
  ]);
  res.send({ products: products.map((product) => toShopProduct(product, offers, store.decimals)), totalPages: countPages(total, perPage) });
};

//one product of the shop, with its offers and reviews
const getShopProduct = async (req, res) => {
  const store = await findStore(req.params.name);
  const product = await Product.findOne({ $and: [await visibleProducts(store.id), { _id: req.params.id }] })
    .select(DETAIL_FIELDS)
    .populate("categoryID", "name");
  if (!product) throw new HttpError(404, "Product not found");

  const [offers, reviews, ratings] = await Promise.all([
    getActiveOffers(store.id),
    Review.find({ productID: product.id, published: true }).sort({ createdAt: -1 }).limit(30).select("name stars text createdAt"),
    Review.aggregate([{ $match: { productID: product._id, published: true } }, { $group: { _id: null, average: { $avg: "$stars" }, count: { $sum: 1 } } }]),
  ]);
  const own = offers.filter((offer) => isFor(offer, product.id));

  // The price of each pack is calculated like in the order, with all the offers
  const packs = own.find(({ type }) => type === "packs");
  const tiers = (packs?.tiers || []).map(({ quantity, label }, index) => {
    const { subtotal, discount } = priceCart({ items: [{ productID: product.id, price: product.price, quantity }], offers: own, decimals: store.decimals });
    return { quantity, label, total: subtotal - discount, saved: discount, popular: index === packs.popular };
  });
  const bogo = own.find(({ type }) => type === "bogo");
  const { average = 0, count = 0 } = ratings[0] || {};
  res.send({
    ...toShopProduct(product, offers, store.decimals),
    packs: tiers,
    bogo: bogo ? { buy: bogo.buy, free: bogo.free } : null,
    reviews,
    rating: { average: Math.round(average * 10) / 10, count },
  });
};

module.exports = { findStore, visibleProducts, getActiveOffers, getShop, getShopProducts, getShopProduct };
