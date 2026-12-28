const express = require("express");
const cors = require("cors");

const auth = require("./middlewares/auth");
const errorHandler = require("./middlewares/errorHandler");

const app = express();

app.use(express.json());
app.use(cors());

app.get("/health", (req, res) => res.send({ status: "ok" }));

// Signup, login and invitations are public, the other user routes check the token themselves
app.use("/user", require("./routers/userRouter"));

// The public shop of each store, anyone can read it and order
app.use("/shop", require("./routers/shopRouter"));

// Everything below needs a valid token
app.use("/store", auth, require("./routers/storeRouter"));
app.use("/category", auth, require("./routers/categoryRouter"));
app.use("/product", auth, require("./routers/productRouter"));
app.use("/customer", auth, require("./routers/customerRouter"));
app.use("/order", auth, require("./routers/orderRouter"));
app.use("/theme", auth, require("./routers/themeRouter"));
app.use("/offer", auth, require("./routers/offerRouter"));
app.use("/review", auth, require("./routers/reviewRouter"));
app.use("/analytics", auth, require("./routers/analyticsRouter"));
app.use("/admin", auth, require("./routers/adminRouter"));

app.use((req, res) => res.status(404).send({ message: "Route not found" }));
app.use(errorHandler);

module.exports = app;
