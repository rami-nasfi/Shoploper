const Product = require("../models/productModel");
const Theme = require("../models/themeModel");
const cloudinary = require("../utils/cloudinary");
const HttpError = require("../utils/httpError");
const logActivity = require("../utils/activity");
const { getStoreFor } = require("../utils/storeAccess");

const findTheme = async (storeID) => (await Theme.findOne({ storeID })) || new Theme({ storeID });

//display the design, the default one if the store has not saved it yet
const themeData = async (req, res) => {
  const store = await getStoreFor(req.user, req.params.storeID, "design");
  res.send(await findTheme(store.id));
};

// Only these can be changed here: storeID and logo cannot
const FIELDS = ["style", "accent", "logoPlace", "stickyTop", "announcement", "topBar", "shape", "homeProductID", "footer", "show", "nav"];

//publish the design
const updateTheme = async (req, res) => {
  const store = await getStoreFor(req.user, req.params.storeID, "design");
  const theme = await findTheme(store.id);
  for (const field of FIELDS) {
    if (req.body[field] !== undefined) theme[field] = req.body[field];
  }
  await theme.validate();
  if (theme.homeProductID && !(await Product.exists({ _id: theme.homeProductID, storeID: store.id }))) {
    throw new HttpError(400, "The product of the home page is not in this store");
  }
  await theme.save();
  await logActivity(req.user, store, "Published the design");
  res.send(theme);
};

//change or remove the logo
const updateLogo = async (req, res) => {
  const store = await getStoreFor(req.user, req.params.storeID, "design");
  const theme = await findTheme(store.id);
  theme.logo = req.file ? (await cloudinary.uploader.upload(req.file.path)).secure_url : undefined;
  await theme.save();
  res.send(theme);
};

module.exports = { themeData, updateTheme, updateLogo };
