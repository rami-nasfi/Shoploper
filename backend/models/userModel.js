const mongoose = require("mongoose");

//schema
let userSchema = new mongoose.Schema(
  {
    email: { type: String, lowercase: true, trim: true },
    password: String,
    name: String,
    role: { type: String, enum: ["admin", "staff"] },
    storeID: { type: mongoose.Schema.ObjectId, ref: "store" },
  },
  { timestamps: true }
);

//model
const User = mongoose.model("user", userSchema);

module.exports = User;
