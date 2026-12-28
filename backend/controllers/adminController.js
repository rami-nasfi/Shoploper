const Order = require("../models/orderModel");
const Product = require("../models/productModel");
const Store = require("../models/storeModel");
const User = require("../models/userModel");
const Visitor = require("../models/visitorModel");
const HttpError = require("../utils/httpError");
const { readListQuery, countPages } = require("../utils/pagination");

const DAY = 24 * 60 * 60 * 1000;
const since = (days) => new Date(Date.now() - days * DAY);
const now = () => ({ updatedAt: { $gt: new Date(Date.now() - 5 * 60 * 1000) } });

//numbers of the whole platform
const getPlatform = async (req, res) => {
  const lastMonth = { createdAt: { $gt: since(30) } };
  const [users, newUsers, suspended, stores, openStores, orders, storesWithOrders, visitorsNow, newestUsers] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ createdAt: { $gt: since(7) } }),
    User.countDocuments({ suspended: true }),
    Store.countDocuments(),
    Store.countDocuments({ isOpen: { $ne: false } }),
    Order.countDocuments(lastMonth),
    Order.distinct("storeID", lastMonth),
    Visitor.countDocuments(now()),
    User.find().sort({ createdAt: -1 }).limit(6).select("name email role platformAdmin suspended createdAt"),
  ]);
  res.send({ users, newUsers, suspended, stores, openStores, orders, storesWithOrders: storesWithOrders.length, visitorsNow, newestUsers });
};

const getUsers = async (req, res) => {
  const { perPage, skip, search } = readListQuery(req.query);
  const condition = { $or: [{ name: search }, { email: search }] };
  if (req.query.show === "suspended") condition.suspended = true;
  const [total, users] = await Promise.all([
    User.countDocuments(condition),
    User.find(condition).sort({ createdAt: -1 }).skip(skip).limit(perPage).select("-password"),
  ]);
  const data = await Promise.all(users.map(async (user) => ({ ...user.toObject(), stores: await Store.countDocuments({ userID: user.id }) })));
  res.send({ users: data, total, totalPages: countPages(total, perPage) });
};

//suspend an account and its stores, or give them back
const suspendUser = async (req, res) => {
  const user = await User.findById(req.params.id).select("-password");
  if (!user) throw new HttpError(404, "User not found");
  if (user.platformAdmin) throw new HttpError(400, "An admin cannot be suspended");
  user.suspended = req.body.suspended === true;
  await user.save();
  await Store.updateMany({ userID: user.id }, { suspended: user.suspended });
  res.send(user);
};

const getStores = async (req, res) => {
  const { perPage, skip, search } = readListQuery(req.query);
  const condition = { name: search };
  if (req.query.show === "closed") condition.isOpen = false;
  const [total, stores] = await Promise.all([
    Store.countDocuments(condition),
    Store.find(condition).sort({ createdAt: -1 }).skip(skip).limit(perPage).populate("userID", "email"),
  ]);
  const data = await Promise.all(
    stores.map(async (store) => {
      const [visitorsNow, products, sales] = await Promise.all([
        Visitor.countDocuments({ storeID: store.id, ...now() }),
        Product.countDocuments({ storeID: store.id }),
        Order.aggregate([
          { $match: { storeID: store._id, createdAt: { $gt: since(30) }, status: { $nin: Order.CLOSED_STATUS } } },
          { $group: { _id: null, orders: { $sum: 1 }, total: { $sum: "$total" } } },
        ]),
      ]);
      const { _id, name, country, currency, isOpen, suspended, createdAt } = store;
      const { orders = 0, total: amount = 0 } = sales[0] || {};
      return { _id, name, country, currency, isOpen, suspended, createdAt, owner: store.userID?.email, visitorsNow, products, orders, sales: amount };
    })
  );
  res.send({ stores: data, total, totalPages: countPages(total, perPage) });
};

module.exports = { getPlatform, getUsers, suspendUser, getStores };
