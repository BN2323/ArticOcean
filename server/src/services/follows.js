const { Follow } = require("../models");

const followedByUser = async (authorIds, userId) => {
  if (!userId) return new Set();
  const rows = await Follow.findAll({ attributes: ["followingId"], where: { followerId: userId, followingId: authorIds }, raw: true });
  return new Set(rows.map((r) => r.followingId));
};

module.exports = { followedByUser };
