const mongoose = require("mongoose");
const addStoreToProducts = require("./utils/addStoreToProducts");

const RETRY_DELAY = 10000;

// Mongoose reconnects by itself after the first connection, but it does not
// retry if the first one fails (for example when the free cluster is paused).
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");
    await addStoreToProducts();
  } catch (error) {
    console.error("Error connecting to MongoDB:", error.message);
    setTimeout(connectDB, RETRY_DELAY);
  }
}

module.exports = connectDB;
