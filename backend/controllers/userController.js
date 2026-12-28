const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");
const Store = require("../models/storeModel");
const HttpError = require("../utils/httpError");
const { getStoreFor } = require("../utils/storeAccess");
const { OWNER } = require("../utils/rights");

const SALT_ROUND = Number(process.env.SALT_ROUND) || 10;

// Checks the form and saves the user with a hashed password
const saveUser = async ({ name, email, password }, role, staff = {}) => {
  if (!name || !email || !password) throw new HttpError(400, "Fill in the required information");
  if (String(password).length < 6) throw new HttpError(400, "Password must be at least 6 characters");

  const cleanEmail = String(email).trim().toLowerCase();
  if (await User.exists({ email: cleanEmail })) throw new HttpError(409, "This email is already used");

  const hash = await bcrypt.hash(String(password), SALT_ROUND);
  return User.create({ name, email: cleanEmail, password: hash, role, ...staff });
};

const publicUser = ({ id, name, email, role }) => ({ id, name, email, role });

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
  const store = await getStoreFor(req.user, req.params.storeID, OWNER);
  const users = await User.find({ storeID: store.id, role: "staff" }).select("-password");
  res.send({ users });
};

// Finds a staff member and checks that the user owns the store where he works
const findStaff = async (user, id) => {
  const staff = await User.findOne({ _id: id, role: "staff" }).select("-password");
  if (!staff) throw new HttpError(404, "Staff member not found");
  await getStoreFor(user, staff.storeID, OWNER);
  return staff;
};

//change what a staff member can do
const updateStaff = async (req, res) => {
  const staff = await findStaff(req.user, req.params.id);
  staff.rights = [].concat(req.body.rights || []);
  await staff.save();
  res.send(staff);
};

//remove a staff member
const deleteStaff = async (req, res) => {
  const staff = await findStaff(req.user, req.params.id);
  await staff.deleteOne();
  res.send({ message: "Staff member removed" });
};

module.exports = { signupUser, loginUser, saveUser, getStaff, updateStaff, deleteStaff };
