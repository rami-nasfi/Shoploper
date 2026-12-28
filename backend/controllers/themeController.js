const Theme = require("../models/themeModel");
const { getStoreFor } = require("../utils/storeAccess");

//display theme, an empty one if the store has not saved it yet
const themeData = async (req, res) => {
  const store = await getStoreFor(req.user, req.params.storeID);
  const theme = await Theme.findOne({ storeID: store.id });
  res.send(theme || { storeID: store.id, nav: [] });
};

//save the menu, and create the theme the first time
const updateTheme = async (req, res) => {
  const store = await getStoreFor(req.user, req.params.storeID);
  const theme = (await Theme.findOne({ storeID: store.id })) || new Theme({ storeID: store.id });
  theme.nav = req.body.nav;
  await theme.save();
  res.send(theme);
};

module.exports = { themeData, updateTheme };
