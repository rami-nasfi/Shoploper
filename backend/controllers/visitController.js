const mongoose = require("mongoose");
const Visitor = require("../models/visitorModel");
const HttpError = require("../utils/httpError");
const { toDay } = require("../utils/days");
const { findStore } = require("./shopController");

const isVisitorID = (value) => typeof value === "string" && /^[a-z0-9-]{8,40}$/i.test(value);

//a page of the shop was opened. The browser sends what it knows, nothing else is kept.
const addVisit = async (req, res) => {
  const store = await findStore(req.params.name);
  const { visitorID, source, device, returning, productID, checkout } = req.body;
  if (!isVisitorID(visitorID)) throw new HttpError(400, "Invalid visit");

  const change = {
    // Only the first page of the day says where the visitor came from
    $setOnInsert: {
      source: typeof source === "string" ? source.slice(0, 60) : "",
      device: device === "phone" ? "phone" : "computer",
      returning: returning === true,
    },
    $inc: { views: checkout ? 0 : 1 },
  };
  if (mongoose.isValidObjectId(productID)) change.$addToSet = { products: productID };
  if (checkout) change.$set = { checkout: true };
  await Visitor.updateOne({ storeID: store.id, day: toDay(new Date()), visitorID }, change, { upsert: true });
  res.sendStatus(204);
};

// Marks the visitor who ordered and says where he came from
const markOrdered = async (storeID, visitorID) => {
  if (!isVisitorID(visitorID)) return "";
  const visitor = await Visitor.findOneAndUpdate({ storeID, day: toDay(new Date()), visitorID }, { checkout: true, ordered: true });
  return visitor?.source || "";
};

module.exports = { addVisit, markOrdered };
