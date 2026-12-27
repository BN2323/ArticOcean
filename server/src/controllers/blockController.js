const { Op } = require("sequelize");
const { sequelize, User, Block, Follow } = require("../models");
const HttpError = require("../utils/HttpError");
const { toQuery, sendPage } = require("../utils/pagination");

exports.blockUser = async (req, res) => {
  const blockedId = req.valid.params.id;
  const blockerId = req.user.id;
  if (blockedId === blockerId) throw new HttpError(400, "You can't block yourself");
  if (!(await User.count({ where: { id: blockedId } }))) throw new HttpError(404, "User not found");

  await sequelize.transaction(async (transaction) => {
    await Block.bulkCreate([{ blockerId, blockedId }], { ignoreDuplicates: true, transaction });
    const between = [{ followerId: blockerId, followingId: blockedId }, { followerId: blockedId, followingId: blockerId }];
    await Follow.destroy({ where: { [Op.or]: between }, transaction });
  });
  res.json({ message: "User blocked" });
};

exports.unblockUser = async (req, res) => {
  await Block.destroy({ where: { blockerId: req.user.id, blockedId: req.valid.params.id } });
  res.json({ message: "User unblocked" });
};

exports.getBlocked = async (req, res) => {
  const { query } = req.valid;
  const { rows, count } = await Block.findAndCountAll({
    where: { blockerId: req.user.id },
    include: [{ model: User, as: "blocked", attributes: ["id", "username", "name", "avatar"] }],
    order: [["id", "DESC"]],
    ...toQuery(query),
  });
  sendPage(res, { rows: rows.map((r) => r.blocked), count }, query);
};
