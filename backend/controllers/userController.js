const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");
const Store = require("../models/storeModel");
const HttpError = require("../utils/httpError");
const { getStoreFor } = require("../utils/storeAccess");

const SALT_ROUND = Number(process.env.SALT_ROUND) || 10;

// Checks the form and saves the user with a hashed password
const saveUser = async ({ name, email, password }, role, storeID) => {
  if (!name || !email || !password) throw new HttpError(400, "Fill in the required information");
  if (String(password).length < 6) throw new HttpError(400, "Password must be at least 6 characters");

  const cleanEmail = String(email).trim().toLowerCase();
  if (await User.exists({ email: cleanEmail })) throw new HttpError(409, "This email is already used");

  const hash = await bcrypt.hash(String(password), SALT_ROUND);
  return User.create({ name, email: cleanEmail, password: hash, role, storeID });
};

const publicUser = ({ id, name, email, role, storeID }) => ({ id, name, email, role, storeID });

//signup: a new account is always an admin of his own stores
const signupUser = async (req, res) => {
  const user = await saveUser(req.body, "admin");
  res.status(201).send(publicUser(user));
};

//login user
const loginUser = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new HttpError(400, "Fill in both email and password");

  const user = await User.findOne({ email: String(email).trim().toLowerCase() });
  const match = user && (await bcrypt.compare(String(password), user.password));
  if (!match) throw new HttpError(401, "Invalid email or password");

  const store = await Store.find(user.role === "staff" ? { _id: user.storeID } : { userID: user.id });
  const token = jwt.sign({ id: user.id }, process.env.SECRET_KEY, { expiresIn: "7d" });
  res.send({ token, id: user.id, name: user.name, role: user.role, store });
};

//display the staff of a store
const getStaff = async (req, res) => {
  const store = await getStoreFor(req.user, req.params.storeID);
  const users = await User.find({ storeID: store.id, role: "staff" }).select("-password");
  res.send({ users });
};

//add a staff member to a store
const createStaff = async (req, res) => {
  const store = await getStoreFor(req.user, req.body.storeID);
  const user = await saveUser(req.body, "staff", store.id);
  res.status(201).send(publicUser(user));
};

//remove a staff member
const deleteStaff = async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, role: "staff" });
  if (!user) throw new HttpError(404, "Staff member not found");
  await getStoreFor(req.user, user.storeID);
  await user.deleteOne();
  res.send({ message: "Staff member removed" });
};

module.exports = { signupUser, loginUser, getStaff, createStaff, deleteStaff };
