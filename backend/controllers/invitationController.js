const crypto = require("crypto");
const Invitation = require("../models/invitationModel");
const Store = require("../models/storeModel");
const User = require("../models/userModel");
const HttpError = require("../utils/httpError");
const { getStoreFor } = require("../utils/storeAccess");
const { OWNER } = require("../utils/rights");
const { saveUser } = require("./userController");

const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

const hashToken = (token) => crypto.createHash("sha256").update(String(token)).digest("hex");

//invitations that nobody has used yet
const getInvitations = async (req, res) => {
  const store = await getStoreFor(req.user, req.params.storeID, OWNER);
  const invitations = await Invitation.find({ storeID: store.id, expiresAt: { $gt: new Date() } }).select("-tokenHash");
  res.send({ invitations });
};

//invite somebody: the owner receives a link and sends it himself
const createInvitation = async (req, res) => {
  const store = await getStoreFor(req.user, req.body.storeID, OWNER);
  const email = String(req.body.email || "").trim().toLowerCase();
  if (await User.exists({ email })) throw new HttpError(409, "This email already has an account");

  const token = crypto.randomBytes(32).toString("hex");
  const invitation = new Invitation({
    storeID: store.id,
    email,
    rights: req.body.rights,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + SEVEN_DAYS),
  });
  await invitation.validate();
  // A new link replaces the old one
  await Invitation.deleteMany({ storeID: store.id, email });
  await invitation.save();
  // The token is only sent now: the database has just its hash
  res.status(201).send({ token, email, expiresAt: invitation.expiresAt });
};

//cancel an invitation
const deleteInvitation = async (req, res) => {
  const invitation = await Invitation.findById(req.params.id);
  if (!invitation) throw new HttpError(404, "Invitation not found");
  await getStoreFor(req.user, invitation.storeID, OWNER);
  await invitation.deleteOne();
  res.send({ message: "Invitation cancelled" });
};

const validToken = (token) => ({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } });
const EXPIRED = "This invitation has expired or was already used";

//what the invited person sees before he accepts
const getInvitation = async (req, res) => {
  const invitation = await Invitation.findOne(validToken(req.params.token));
  const store = invitation && (await Store.findById(invitation.storeID));
  if (!store) throw new HttpError(404, EXPIRED);
  res.send({ email: invitation.email, storeName: store.name });
};

//accept: the email, the store and the rights come from the invitation, never from the form
const acceptInvitation = async (req, res) => {
  // Deleting it first means that two requests at the same time cannot both use it
  const invitation = await Invitation.findOneAndDelete(validToken(req.params.token));
  if (!invitation) throw new HttpError(404, EXPIRED);
  const { email, storeID, rights } = invitation;
  try {
    await saveUser({ name: req.body.name, email, password: req.body.password }, "staff", { storeID, rights });
  } catch (error) {
    // For example a password that is too short: he can try again with the same link
    await Invitation.create(invitation.toObject());
    throw error;
  }
  res.status(201).send({ email });
};

module.exports = { getInvitations, createInvitation, deleteInvitation, getInvitation, acceptInvitation };
