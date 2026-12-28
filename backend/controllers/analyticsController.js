const Order = require("../models/orderModel");
const Product = require("../models/productModel");
const Visitor = require("../models/visitorModel");
const { getStoreFor, getRights } = require("../utils/storeAccess");
const { MEMBER } = require("../utils/rights");
const { lastDays } = require("../utils/days");

const PERIODS = [1, 7, 30, 90];
const dayOfOrder = { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } };
// Cancelled and returned orders are not sales
const countsAsSale = { $nin: Order.CLOSED_STATUS };
const sumIf = (condition, value = 1) => ({ $sum: { $cond: [condition, value, 0] } });

const between = (days) => {
  const end = new Date(days[days.length - 1]);
  end.setUTCDate(end.getUTCDate() + 1);
  return { $gte: new Date(days[0]), $lt: end };
};

const getOrdersPerDay = (storeID, days) =>
  Order.aggregate([
    { $match: { storeID, createdAt: between(days), status: countsAsSale } },
    { $group: { _id: dayOfOrder, orders: { $sum: 1 }, sales: { $sum: "$total" } } },
  ]);

// A day without anything is there too, with zeros
const fillDays = (days, rows, empty) => days.map((day) => ({ day, ...empty, ...rows.find(({ _id }) => _id === day), _id: undefined }));

//first page of the store
const getOverview = async (req, res) => {
  const store = await getStoreFor(req.user, req.params.storeID, MEMBER);
  const rights = getRights(req.user, store);
  const days = lastDays(14);
  const month = lastDays(30);
  const data = { hasProduct: Boolean(await Product.exists({ storeID: store.id })) };

  if (rights.includes("analytics")) {
    const [orders, visitors, perDay] = await Promise.all([
      Order.aggregate([
        { $match: { storeID: store._id, createdAt: between(month) } },
        {
          $group: {
            _id: null,
            delivered: sumIf({ $eq: ["$status", "Delivered"] }),
            deliveredSales: sumIf({ $eq: ["$status", "Delivered"] }, "$total"),
            open: sumIf({ $in: ["$status", ["Pending", "Confirmed", "Shipped"]] }),
            openSales: sumIf({ $in: ["$status", ["Pending", "Confirmed", "Shipped"]] }, "$total"),
            finished: sumIf({ $in: ["$status", ["Delivered", "Cancelled", "Returned"]] }),
          },
        },
      ]),
      Visitor.aggregate([
        { $match: { storeID: store._id, day: { $gte: month[0] } } },
        { $group: { _id: null, count: { $sum: 1 }, ordered: sumIf("$ordered") } },
      ]),
      getOrdersPerDay(store._id, days),
    ]);
    data.month = { delivered: 0, deliveredSales: 0, open: 0, openSales: 0, finished: 0, ...orders[0] };
    data.visitors = { count: 0, ordered: 0, ...visitors[0] };
    data.days = fillDays(days, perDay, { orders: 0, sales: 0 });
  }
  // The names of the customers are only for those who can see the orders
  if (rights.includes("orders")) {
    data.lastOrders = await Order.find({ storeID: store.id }).sort({ createdAt: -1 }).limit(6).select("number customerName zone total currency status");
  }
  res.send(data);
};

const countVisitors = (storeID, days, group) =>
  Visitor.aggregate([{ $match: { storeID, day: { $gte: days[0], $lte: days[days.length - 1] } } }, { $group: group }, { $sort: { visitors: -1 } }]);

const getTotals = async (storeID, days) => {
  const [visitors, orders] = await Promise.all([
    countVisitors(storeID, days, {
      _id: null,
      visitors: { $sum: 1 },
      views: { $sum: "$views" },
      looked: sumIf({ $gt: [{ $size: "$products" }, 0] }),
      checkout: sumIf("$checkout"),
      ordered: sumIf("$ordered"),
    }),
    getOrdersPerDay(storeID, days),
  ]);
  return {
    visitors: 0,
    views: 0,
    looked: 0,
    checkout: 0,
    ordered: 0,
    ...visitors[0],
    _id: undefined,
    orders: orders.reduce((sum, day) => sum + day.orders, 0),
    sales: orders.reduce((sum, day) => sum + day.sales, 0),
  };
};

// Each source with its visitors and its orders
const getSources = async (storeID, days) => {
  const [visitors, orders] = await Promise.all([
    countVisitors(storeID, days, { _id: "$source", visitors: { $sum: 1 }, ordered: sumIf("$ordered") }),
    Order.aggregate([
      { $match: { storeID, createdAt: between(days), fromShop: true, status: countsAsSale } },
      { $group: { _id: "$source", orders: { $sum: 1 }, sales: { $sum: "$total" } } },
    ]),
  ]);
  return visitors.slice(0, 20).map(({ _id, ...source }) => ({ source: _id, ...source, orders: 0, sales: 0, ...orders.find((row) => row._id === _id), _id: undefined }));
};

// Which products are looked at and which are ordered
const getProducts = async (storeID, days) => {
  const [viewed, ordered] = await Promise.all([
    Visitor.aggregate([
      { $match: { storeID, day: { $gte: days[0] } } },
      { $unwind: "$products" },
      { $group: { _id: "$products", visitors: { $sum: 1 } } },
      { $sort: { visitors: -1 } },
      { $limit: 20 },
    ]),
    Order.aggregate([
      { $match: { storeID, createdAt: between(days), status: countsAsSale } },
      { $unwind: "$items" },
      { $group: { _id: "$items.productID", quantity: { $sum: "$items.quantity" } } },
    ]),
  ]);
  const products = await Product.find({ storeID, _id: { $in: viewed.map(({ _id }) => _id) } }).select("name");
  return products
    .map((product) => ({
      name: product.name,
      visitors: viewed.find(({ _id }) => String(_id) === product.id).visitors,
      quantity: ordered.find(({ _id }) => String(_id) === product.id)?.quantity || 0,
    }))
    .sort((a, b) => b.visitors - a.visitors);
};

//who visits the shop, where they come from and what they do
const getAnalytics = async (req, res) => {
  const store = await getStoreFor(req.user, req.params.storeID, "analytics");
  const period = PERIODS.includes(Number(req.query.days)) ? Number(req.query.days) : 7;
  const both = lastDays(period * 2);
  const [before, days] = [both.slice(0, period), both.slice(period)];
  const id = store._id;

  const [totals, totalsBefore, perDay, sources, products, devices, returning] = await Promise.all([
    getTotals(id, days),
    getTotals(id, before),
    countVisitors(id, days, { _id: "$day", visitors: { $sum: 1 }, ordered: sumIf("$ordered") }),
    getSources(id, days),
    getProducts(id, days),
    countVisitors(id, days, { _id: "$device", visitors: { $sum: 1 } }),
    countVisitors(id, days, { _id: "$returning", visitors: { $sum: 1 } }),
  ]);
  const count = (rows, key) => rows.find(({ _id }) => _id === key)?.visitors || 0;
  res.send({
    totals,
    before: totalsBefore,
    days: fillDays(days, perDay, { visitors: 0, ordered: 0 }),
    sources,
    products,
    devices: { phone: count(devices, "phone"), computer: count(devices, "computer") },
    visits: { first: count(returning, false), back: count(returning, true) },
  });
};

module.exports = { getOverview, getAnalytics };
