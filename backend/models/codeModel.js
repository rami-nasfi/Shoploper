const mongoose = require("mongoose");

// A discount code that the customer writes in the order form
let codeSchema = new mongoose.Schema(
  {
    storeID: { type: mongoose.Schema.ObjectId, ref: "store", required: true },
    code: { type: String, required: [true, "Write the code"], uppercase: true, trim: true, match: [/^[A-Z0-9-]{2,20}$/, "Use 2 to 20 letters and numbers for the code"] },
    kind: { type: String, enum: ["percent", "fixed"], default: "percent" },
    value: {
      type: Number,
      required: [true, "Write the value of the code"],
      min: [0, "The value cannot be negative"],
      validate: {
        validator(value) {
          return this.kind !== "percent" || value <= 90;
        },
        message: "A discount cannot be more than 90 %",
      },
    },
    minimum: { type: Number, min: 0, default: 0 },
    maxUses: { type: Number, min: 1, default: null },
    uses: { type: Number, default: 0 },
  },
  { timestamps: true }
);
codeSchema.index({ storeID: 1, code: 1 }, { unique: true });

const Code = mongoose.model("code", codeSchema);

module.exports = Code;
