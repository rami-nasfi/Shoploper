const requirePlatformAdmin = (req, res, next) => {
  // 404 and not 403: nobody needs to know that this part exists
  if (!req.user.platformAdmin) return res.status(404).send({ message: "Route not found" });
  next();
};

module.exports = requirePlatformAdmin;
