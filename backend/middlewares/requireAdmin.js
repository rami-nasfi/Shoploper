const requireAdmin = (req, res, next) => {
  if (req.user.role !== "admin") return res.status(403).send({ message: "Only an admin can do this" });
  next();
};

module.exports = requireAdmin;
