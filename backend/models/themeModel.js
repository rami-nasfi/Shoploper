const mongoose = require("mongoose");

const choice = (values) => ({ type: String, enum: { values, message: "Unknown choice: {VALUE}" }, default: values[0] });
const text = (max) => ({ type: String, trim: true, maxlength: [max, "One of the texts is too long"], default: "" });
const shown = { type: Boolean, default: true };

// How the public shop looks
const themeSchema = new mongoose.Schema(
  {
    storeID: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "store", index: true },
    style: choice(["marche", "eclat", "volt"]),
    accent: { type: String, match: [/^#[0-9a-f]{6}$/i, "The color is invalid"], default: "#de2c1b" },
    logo: String,
    logoPlace: choice(["left", "center"]),
    stickyTop: { type: Boolean, default: false },
    announcement: text(120),
    topBar: choice(["theme", "soft", "color"]),
    shape: choice(["theme", "square", "round", "pill"]),
    // Without a product, the home page shows all of them
    homeProductID: { type: mongoose.Schema.Types.ObjectId, ref: "product", default: null },
    footer: { facebook: text(200), instagram: text(200), tiktok: text(200), email: text(120), phone: text(30), address: text(200) },
    show: { benefits: shown, reviews: shown, faq: shown, orderBar: shown },
    nav: [
      {
        _id: false,
        index: { type: Number, required: true },
        text: { type: String, required: [true, "Write the name of each link"], maxlength: [30, "The name of a link is too long"] },
        link: { type: String, required: true },
      },
    ],
  },
  { timestamps: true }
);

const Theme = mongoose.model("Theme", themeSchema);

module.exports = Theme;
