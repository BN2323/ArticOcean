const crypto = require("node:crypto");
const { OAuth2Client } = require("google-auth-library");
const { fn, col, where } = require("sequelize");
const { User } = require("../models");
const config = require("../config/config");
const HttpError = require("../utils/HttpError");

const client = new OAuth2Client();

const readCredential = async (credential) => {
  if (!config.GOOGLE_CLIENT_ID) throw new HttpError(503, "Google sign in isn't set up yet");
  let person;
  try {
    const ticket = await client.verifyIdToken({ idToken: credential, audience: config.GOOGLE_CLIENT_ID });
    person = ticket.getPayload();
  } catch {
    throw new HttpError(401, "Google sign in failed. Please try again.");
  }
  if (!person.email || !person.email_verified) throw new HttpError(401, "Confirm your email with Google first");
  return { ...person, email: person.email.toLowerCase() };
};

const freeUsername = async (email) => {
  const base = email.split("@")[0].replace(/[^a-z0-9_]/g, "").slice(0, 14);
  const start = base.length < 3 ? "user" : base;
  for (let name = start; ; name = `${start}${crypto.randomInt(100_000, 1_000_000)}`) {
    if (!(await User.count({ where: where(fn("lower", col("username")), name) }))) return name;
  }
};

// Google only proves who owns Gmail and Google Workspace addresses.
const ownsEmail = ({ email, hd }) => email.endsWith("@gmail.com") || Boolean(hd);

const linkAccount = async (user, person) => {
  if (user.googleId || !ownsEmail(person)) {
    throw new HttpError(409, "This email already has an account. Sign in with your password instead.");
  }
  // Someone else may have signed up with this email first, so an unconfirmed password stops working.
  const takeOver = user.emailVerifiedAt ? {} : { password: null, emailVerifiedAt: new Date(), tokenVersion: user.tokenVersion + 1 };
  return user.update({ googleId: person.sub, ...takeOver });
};

const signInWithGoogle = async (credential) => {
  const person = await readCredential(credential);
  const known = await User.findOne({ where: { googleId: person.sub } });
  if (known) return { user: known, isNew: false };

  const sameEmail = await User.findOne({ where: { email: person.email } });
  if (sameEmail) return { user: await linkAccount(sameEmail, person), isNew: false };

  const username = await freeUsername(person.email);
  const user = await User.create({
    username,
    email: person.email,
    name: (person.name || username).slice(0, 255),
    avatar: person.picture?.length <= 255 ? person.picture : null,
    googleId: person.sub,
    emailVerifiedAt: new Date(),
  });
  return { user, isNew: true };
};

module.exports = { signInWithGoogle };
