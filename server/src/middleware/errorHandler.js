// Last stop for errors: always answers with JSON
module.exports = function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "The request body is not valid JSON." });
  }
  if (err.name === "ValidationError") {
    return res.status(400).json({
      message: "Some values are not valid.",
      errors: Object.values(err.errors).map((e) => e.message),
    });
  }
  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server." });
};
