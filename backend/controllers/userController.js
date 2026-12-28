const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Activity = require("../models/activityModel");
const User = require("../models/userModel");
const Store = require("../models/storeModel");
const HttpError = require("../utils/httpError");
const { getStoreFor } = require("../utils/storeAccess");
const { OWNER } = require("../utils/rights");

const SALT_ROUND = Number(process.env.SALT_ROUND) || 10;

const hashPassword = (password) => {
  if (String(password || "").length < 6) throw new HttpError(400, "Password must be at least 6 characters");
  return bcrypt.hash(String(password), SALT_ROUND);
};

// Checks the form and saves the user with a hashed password
const saveUser = async ({ name, email, password }, role, staff = {}) => {
  if (!name || !email || !password) throw new HttpError(400, "Fill in the required information");

  const cleanEmail = String(email).trim().toLowerCase();
  if (await User.exists({ email: cleanEmail })) throw new HttpError(409, "This email is already used");

  const hash = await hashPassword(password);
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

  if (user.suspended) throw new HttpError(403, "This account is suspended");

  const store = await Store.find(user.role === "staff" ? { _id: user.storeID } : { userID: user.id });
  const token = jwt.sign({ id: user.id }, process.env.SECRET_KEY, { expiresIn: "7d" });
  res.send({ token, id: user.id, name: user.name, role: user.role, email: user.email, platformAdmin: user.platformAdmin, store });
};

//change the password of the connected user
const changePassword = async (req, res) => {
  const { current, password } = req.body;
  const user = await User.findById(req.user.id);
  if (!(await bcrypt.compare(String(current || ""), user.password))) throw new HttpError(400, "The current password is wrong");
  user.password = await hashPassword(password);
  await user.save();
  res.send({ message: "Password changed" });
};

//display the staff of a store and what they did
const getStaff = async (req, res) => {
  const store = await getStoreFor(req.user, req.params.storeID, OWNER);
  const [users, activity] = await Promise.all([
    User.find({ storeID: store.id, role: "staff" }).select("-password"),
    Activity.find({ storeID: store.id }).sort({ createdAt: -1 }).limit(30),
  ]);
  res.send({ users, activity });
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

module.exports = { signupUser, loginUser, saveUser, changePassword, getStaff, updateStaff, deleteStaff };
