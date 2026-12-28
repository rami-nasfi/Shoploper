const Order = require("../models/orderModel");
const Customer = require("../models/customerModel");
const Product = require("../models/productModel");
const Visit = require("../models/visitModel");
const { getStoreFor, getRights } = require("../utils/storeAccess");
const { lastDays } = require("../utils/days");

const PERIODS = [7, 30, 90];

const dayOfOrder = { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } };

// Visits, orders and sales of each day. A day without anything is there too, with zeros.
const getDays = async (storeID, days) => {
  const [visits, orders] = await Promise.all([
    Visit.find({ storeID, day: { $gte: days[0] } }),
    Order.aggregate([
      { $match: { storeID, createdAt: { $gte: new Date(days[0]) }, status: { $ne: "Cancelled" } } },
      {
        $group: {
          _id: dayOfOrder,
          orders: { $sum: 1 },
          shopOrders: { $sum: { $cond: [{ $eq: ["$source", "shop"] }, 1, 0] } },
          sales: { $sum: "$total" },
        },
      },
    ]),
  ]);
  return days.map((day) => {
    const { visitors = 0, views = 0 } = visits.find((visit) => visit.day === day) || {};
    const { orders: count = 0, shopOrders = 0, sales = 0 } = orders.find(({ _id }) => _id === day) || {};
    return { day, visitors, views, orders: count, shopOrders, sales };
  });
};

const getTopProducts = (storeID, days) =>
  Order.aggregate([
    { $match: { storeID, createdAt: { $gte: new Date(days[0]) }, status: { $ne: "Cancelled" } } },
    { $unwind: "$items" },
    { $group: { _id: "$items.productID", name: { $last: "$items.name" }, quantity: { $sum: "$items.quantity" } } },
    { $sort: { quantity: -1, name: 1 } },
    { $limit: 5 },
  ]);

//numbers of the store, its last orders and the statistics of a period
const getDashboard = async (req, res) => {
  const store = await getStoreFor(req.user, req.params.storeID, "statistics");
  const period = PERIODS.includes(Number(req.query.days)) ? Number(req.query.days) : 7;
  const dayNames = lastDays(period);

  const [earnings, orders, customers, products, lastOrders, days, topProducts] = await Promise.all([
    // Only money that was received counts as earnings
    Order.aggregate([{ $match: { storeID: store._id, ...Order.PAID } }, { $group: { _id: null, total: { $sum: "$total" } } }]),
    Order.countDocuments({ storeID: store.id }),
    Customer.countDocuments({ storeID: store.id }),
    Product.countDocuments({ storeID: store.id }),
    Order.find({ storeID: store.id }).sort({ createdAt: -1 }).limit(5).select("createdAt customerName total currency status"),
    getDays(store._id, dayNames),
    getTopProducts(store._id, dayNames),
  ]);

  const sum = (key) => days.reduce((total, day) => total + day[key], 0);
  const visitors = sum("visitors");
  res.send({
    earnings: earnings[0]?.total || 0,
    orders,
    customers,
    products,
    // The names of the customers are only for those who can see the orders
    lastOrders: getRights(req.user, store).includes("orders") ? lastOrders : [],
    period: {
      days,
      visitors,
      views: sum("views"),
      orders: sum("orders"),
      sales: sum("sales"),
      // Part of the visitors who ordered. Orders written by the team do not count.
      conversion: visitors ? Math.min(sum("shopOrders") / visitors, 1) : null,
    },
    topProducts,
  });
};

module.exports = { getDashboard };
