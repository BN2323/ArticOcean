const jwt = require("jsonwebtoken");
const { User } = require("../models");
const config = require("../config/config");
const HttpError = require("../utils/HttpError");

const readToken = (req) => {
  const token = req.headers.authorization?.split(" ")[1];
  // The website sends "null" when nobody is signed in.
  return token === "null" || token === "undefined" ? undefined : token;
};

async function authMiddleware(req, res, next) {
  const token = readToken(req);
  if (!token) throw new HttpError(401, "Unauthorized");

  let decoded;
  try {
    decoded = jwt.verify(token, config.JWT_SECRET);
  } catch {
    throw new HttpError(401, "Invalid token");
  }

  const user = await User.findByPk(decoded.id);
  if (!user) throw new HttpError(401, "Unauthorized");
  // The version goes up when a password is reset, which signs out older logins.
  if ((decoded.version ?? 0) !== user.tokenVersion) throw new HttpError(401, "Invalid token");

  req.user = user;
  next();
}

authMiddleware.optional = (req, res, next) => (readToken(req) ? authMiddleware(req, res, next) : next());

module.exports = authMiddleware;
