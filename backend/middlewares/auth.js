const jwt = require("jsonwebtoken");
const User = require("../models/userModel");

// Checks the token and loads the user, so a deleted user loses access at once
const auth = async (req, res, next) => {
  const token = (req.headers.authorization || "").split(" ")[1];
  if (!token) return res.status(401).send({ message: "Please log in" });

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.SECRET_KEY);
  } catch (error) {
    const message = error.name === "TokenExpiredError" ? "Your session has expired" : "Invalid token";
    return res.status(401).send({ message });
  }

  try {
    const user = await User.findById(decoded.id).select("-password");
    if (!user) return res.status(401).send({ message: "This account no longer exists" });
    if (user.suspended) return res.status(403).send({ message: "This account is suspended" });
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = auth;
