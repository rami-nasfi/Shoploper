const mongoose = require("mongoose");
const { RIGHTS } = require("../utils/rights");

//schema
let invitationSchema = new mongoose.Schema(
  {
    storeID: { type: mongoose.Schema.ObjectId, ref: "store", required: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, "Email is invalid"] },
    rights: [{ type: String, enum: { values: RIGHTS, message: "Unknown right" } }],
    // Only the hash of the link is saved, like a password
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

// MongoDB deletes an invitation by itself after its date
invitationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

//model
const Invitation = mongoose.model("invitation", invitationSchema);

module.exports = Invitation;
