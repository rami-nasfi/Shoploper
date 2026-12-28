const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const auth = require("../middlewares/auth");
const { signupUser, loginUser, changePassword, getStaff, updateStaff, deleteStaff } = require("../controllers/userController");
const {
  getInvitations,
  createInvitation,
  deleteInvitation,
  getInvitation,
  acceptInvitation,
} = require("../controllers/invitationController");

const router = express.Router();

router.post("/signup", asyncHandler(signupUser));
router.post("/login", asyncHandler(loginUser));

// The invited person has no account yet, the token of the link is his proof
router.get("/invitation/:token", asyncHandler(getInvitation));
router.post("/invitation/:token", asyncHandler(acceptInvitation));

router.put("/password", auth, asyncHandler(changePassword));
router.get("/store/:storeID", auth, asyncHandler(getStaff));
router.put("/staff/:id", auth, asyncHandler(updateStaff));
router.delete("/staff/:id", auth, asyncHandler(deleteStaff));
router.get("/store/:storeID/invitations", auth, asyncHandler(getInvitations));
router.post("/invite", auth, asyncHandler(createInvitation));
router.delete("/invite/:id", auth, asyncHandler(deleteInvitation));

module.exports = router;
