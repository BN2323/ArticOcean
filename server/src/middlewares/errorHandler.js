const HttpError = require("../utils/HttpError");

const notFound = (req, res, next) => next(new HttpError(404, "Route not found"));

const uniqueMessage = (err) => {
  const fields = [...Object.keys(err.fields ?? {}), ...err.errors.map((e) => e.path)].join();
  if (/email/i.test(fields)) return "Email already used";
  if (/username/i.test(fields)) return "Username already taken";
  return "Already exists";
};

// Raw database errors can contain submitted values, so never log or send them.
const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err instanceof HttpError) return res.status(err.status).json({ message: err.message });
  if (err.name === "SequelizeUniqueConstraintError") return res.status(409).json({ message: uniqueMessage(err) });
  if (err.name === "SequelizeValidationError") {
    return res.status(400).json({ message: err.errors[0]?.message || "Invalid input" });
  }
  if (err.original?.code === "ER_DATA_TOO_LONG") return res.status(413).json({ message: "The text or image is too large" });
  if (err.status === 413) return res.status(413).json({ message: "The request is too large" });
  if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ message: "Invalid request" });

  console.error(`${req.method} ${req.baseUrl}${req.path} failed:`, err.name, err.original?.code ?? err.code ?? "");
  res.status(500).json({ message: "Server error" });
};

module.exports = { notFound, errorHandler };
