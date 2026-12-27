const HttpError = require("../utils/HttpError");

module.exports = (req, res, next) => next(req.user.isAdmin ? undefined : new HttpError(403, "Only admins can do this"));
