const Theme = require("../models/themeModel");
const { getStoreFor } = require("../utils/storeAccess");

//display theme, an empty one if the store has not saved it yet
const themeData = async (req, res) => {
  const store = await getStoreFor(req.user, req.params.storeID, "shop");
  const theme = await Theme.findOne({ storeID: store.id });
  res.send(theme || { storeID: store.id, style: "classic", nav: [] });
};

//save the menu or the style, and create the theme the first time
const updateTheme = async (req, res) => {
  const store = await getStoreFor(req.user, req.params.storeID, "shop");
  const theme = (await Theme.findOne({ storeID: store.id })) || new Theme({ storeID: store.id });
  const { nav, style } = req.body;
  if (nav !== undefined) theme.nav = nav;
  if (style !== undefined) theme.style = style;
  await theme.save();
  res.send(theme);
};

module.exports = { themeData, updateTheme };
