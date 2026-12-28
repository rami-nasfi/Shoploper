const mongoose = require("mongoose");
const { RIGHTS } = require("../utils/rights");

//schema
let userSchema = new mongoose.Schema(
  {
    email: { type: String, lowercase: true, trim: true },
    password: String,
    name: String,
    role: { type: String, enum: ["admin", "staff"] },
    storeID: { type: mongoose.Schema.ObjectId, ref: "store" },
    // Only for the staff. The default is what every staff member could do before the rights existed.
    rights: { type: [{ type: String, enum: RIGHTS }], default: ["orders", "customers", "analytics"] },
    // The admin of the platform sees all the users and stores: npm run admin -- email
    platformAdmin: { type: Boolean, default: false },
    suspended: { type: Boolean, default: false },
  },
  { timestamps: true }
);

//model
const User = mongoose.model("user", userSchema);

module.exports = User;
