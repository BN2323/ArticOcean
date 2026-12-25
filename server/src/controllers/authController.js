const jwt = require("jsonwebtoken");
const { User } = require("../models");
const config = require("../config/config");
const HttpError = require("../utils/HttpError");

const sendLogin = (res, status, user) => {
  const token = jwt.sign({ id: user.id }, config.JWT_SECRET, { expiresIn: "7d" });
  const { id, username, name, email, bio, avatar } = user;
  res.status(status).json({ user: { id, username, name, email, bio, avatar }, token });
};

exports.register = async (req, res) => {
  sendLogin(res, 201, await User.create(req.valid.body));
};

exports.login = async (req, res) => {
  const { email, password } = req.valid.body;
  const user = await User.findOne({ where: { email } });
  if (!user || !(await user.validatePassword(password))) throw new HttpError(400, "Invalid credentials");
  sendLogin(res, 200, user);
};
