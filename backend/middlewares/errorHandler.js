// Express recognizes an error middleware by its four parameters
const errorHandler = (error, req, res, next) => {
  if (error.status) return res.status(error.status).send({ message: error.message });
  if (error.name === "MulterError") return res.status(400).send({ message: error.message });
  if (error.name === "ValidationError") {
    const message = Object.values(error.errors)
      .map((item) => item.message)
      .join(", ");
    return res.status(400).send({ message });
  }
  if (error.name === "CastError") return res.status(400).send({ message: `Invalid ${error.path}` });

  // Two requests at the same time saved the same unique value
  if (error.code === 11000) return res.status(409).send({ message: "This already exists" });

  console.error(error);
  res.status(500).send({ message: "Something went wrong, please try again" });
};

module.exports = errorHandler;
