const Review = require("../models/reviewModel");
const logActivity = require("../utils/activity");
const { getStoreFor } = require("../utils/storeAccess");

//reviews of a store, the hidden ones or the published ones
const getReviews = async (req, res) => {
  const store = await getStoreFor(req.user, req.query.storeID, "reviews");
  const published = req.query.published === "true";
  const [reviews, toRead, publishedCount] = await Promise.all([
    Review.find({ storeID: store.id, published }).sort({ createdAt: -1 }).limit(100).populate("productID", "name"),
    Review.countDocuments({ storeID: store.id, published: false }),
    Review.countDocuments({ storeID: store.id, published: true }),
  ]);
  res.send({ reviews, toRead, published: publishedCount });
};

const readSelection = async (req) => {
  const store = await getStoreFor(req.user, req.body.storeID, "reviews");
  // storeID is in the condition, so the ids of another store do nothing
  return { store, condition: { storeID: store.id, _id: { $in: [].concat(req.body.ids || []).map(String) } } };
};

//publish or hide the selected reviews. The text of a customer cannot be changed.
const publishReviews = async (req, res) => {
  const { store, condition } = await readSelection(req);
  const published = req.body.published === true;
  const { modifiedCount } = await Review.updateMany(condition, { published });
  await logActivity(req.user, store, `${published ? "Published" : "Hid"} ${modifiedCount} reviews`);
  res.send({ count: modifiedCount });
};

const deleteReviews = async (req, res) => {
  const { store, condition } = await readSelection(req);
  const { deletedCount } = await Review.deleteMany(condition);
  await logActivity(req.user, store, `Deleted ${deletedCount} reviews`);
  res.send({ count: deletedCount });
};

module.exports = { getReviews, publishReviews, deleteReviews };
