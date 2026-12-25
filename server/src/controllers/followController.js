const { User } = require("../models");
const HttpError = require("../utils/HttpError");

const findUser = async (id) => {
  const user = await User.findByPk(id);
  if (!user) throw new HttpError(404, "User not found.");
  return user;
};

exports.followUser = async (req, res) => {
  const target = await findUser(req.valid.params.id);
  if (target.id === req.user.id) throw new HttpError(400, "You can't follow yourself.");
  await req.user.addFollowing(target);
  res.json({ message: "User followed successfully." });
};

exports.unfollowUser = async (req, res) => {
  await req.user.removeFollowing(await findUser(req.valid.params.id));
  res.json({ message: "User unfollowed successfully." });
};
