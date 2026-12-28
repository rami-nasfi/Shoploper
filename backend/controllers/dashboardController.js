const Order = require("../models/orderModel");
const Customer = require("../models/customerModel");
const Product = require("../models/productModel");
const Category = require("../models/categoryModel");
const { getStoreFor } = require("../utils/storeAccess");

//numbers of the store and its last orders
const getDashboard = async (req, res) => {
  const store = await getStoreFor(req.user, req.params.storeID);
  const categoryIDs = await Category.find({ storeID: store.id }).distinct("_id");

  const [earnings, orders, customers, products, lastOrders] = await Promise.all([
    // Only orders that are really paid count as earnings
    Order.aggregate([
      { $match: { storeID: store._id, status: { $in: ["Paid", "Shipped"] } } },
      { $group: { _id: null, total: { $sum: "$total" } } },
    ]),
    Order.countDocuments({ storeID: store.id }),
    Customer.countDocuments({ storeID: store.id }),
    Product.countDocuments({ categoryID: { $in: categoryIDs } }),
    Order.find({ storeID: store.id }).sort({ createdAt: -1 }).limit(5),
  ]);

  res.send({ earnings: earnings[0]?.total || 0, orders, customers, products, lastOrders });
};

module.exports = { getDashboard };
