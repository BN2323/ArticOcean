const jwt = require("jsonwebtoken");
const { User } = require("../models");
const config = require("../config/config");
const HttpError = require("../utils/HttpError");
const { canSendMail, sendMail } = require("../services/mail");
const { sendCode, useCode } = require("../services/emailCodes");
const { signInWithGoogle } = require("../services/googleLogin");

const sendLogin = (res, status, user) => {
  const token = jwt.sign({ id: user.id, version: user.tokenVersion }, config.JWT_SECRET, { expiresIn: "7d" });
  const { id, username, name, email, bio, avatar } = user;
  res.status(status).json({
    user: { id, username, name, email, bio, avatar, isEmailVerified: Boolean(user.emailVerifiedAt) },
    token,
  });
};

const checkMail = () => {
  if (!canSendMail()) throw new HttpError(503, "Email isn't set up yet");
};

// Runs after the answer is sent, so its speed doesn't show whether an email has an account.
const inBackground = (work) => work.catch((err) => console.error("Email failed:", err.message));

exports.register = async (req, res) => {
  sendLogin(res, 201, await User.create(req.valid.body));
};

exports.login = async (req, res) => {
  const { email, password } = req.valid.body;
  const user = await User.findOne({ where: { email } });
  if (!user || !(await user.validatePassword(password))) throw new HttpError(400, "Invalid credentials");
  sendLogin(res, 200, user);
};

exports.google = async (req, res) => {
  const { user, isNew } = await signInWithGoogle(req.valid.body.credential);
  sendLogin(res, isNew ? 201 : 200, user);
};

const sendResetCode = async (email) => {
  const user = await User.findOne({ where: { email } });
  if (user) await sendCode(user, "reset");
};

exports.forgotPassword = (req, res) => {
  checkMail();
  res.json({ message: "If this email has an account, we sent it a code." });
  inBackground(sendResetCode(req.valid.body.email));
};

exports.resetPassword = async (req, res) => {
  const { email, code, password } = req.valid.body;
  const user = await User.findOne({ where: { email } });
  if (!user || !(await useCode(user.id, "reset", code))) throw new HttpError(400, "The code is wrong or has expired");

  await user.update({ password, tokenVersion: user.tokenVersion + 1, emailVerifiedAt: user.emailVerifiedAt ?? new Date() });
  res.json({ message: "Password changed. Sign in with your new password." });
  inBackground(
    sendMail({
      to: user.email,
      subject: "Your ArticOcean password was changed",
      text: "Your password was just changed, and every device was signed out.\nIf this wasn't you, reset your password again now.",
    })
  );
};

exports.sendVerifyCode = async (req, res) => {
  checkMail();
  if (req.user.emailVerifiedAt) throw new HttpError(400, "Your email is already confirmed");
  if (!(await sendCode(req.user, "verify"))) throw new HttpError(429, "Please wait before asking for another code");
  res.json({ message: "We sent a code to your email." });
};

exports.verifyEmail = async (req, res) => {
  if (!(await useCode(req.user.id, "verify", req.valid.body.code))) throw new HttpError(400, "The code is wrong or has expired");
  await req.user.update({ emailVerifiedAt: new Date() });
  res.json({ message: "Email confirmed" });
};
