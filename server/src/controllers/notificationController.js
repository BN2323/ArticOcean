const { Op } = require("sequelize");
const { Notification, User, Article } = require("../models");
const { notBlocked } = require("../services/blocks");
const { toQuery, sendPage } = require("../utils/pagination");

const visibleTo = (userId) => ({
  [Op.and]: [
    { userId },
    notBlocked(userId, '"Notification"."actorId"'),
    // Someone who got a reply loses it when the writer makes the article private.
    { [Op.or]: [{ articleId: null }, { "$article.authorId$": userId }, { "$article.visibility$": { [Op.ne]: "private" } }] },
  ],
});
const ARTICLE = { model: Article, as: "article", attributes: ["id", "title"] };

exports.getNotifications = async (req, res) => {
  const { query } = req.valid;
  const { rows, count } = await Notification.findAndCountAll({
    where: visibleTo(req.user.id),
    attributes: ["id", "type", "commentId", "isRead", "createdAt"],
    include: [{ model: User, as: "actor", attributes: ["id", "username", "name", "avatar"] }, ARTICLE],
    order: [["id", "DESC"]],
    ...toQuery(query),
  });
  sendPage(res, { rows, count }, query);
};

exports.getUnreadCount = async (req, res) => {
  const where = { [Op.and]: [visibleTo(req.user.id), { isRead: false }] };
  res.json({ count: await Notification.count({ where, include: [ARTICLE] }) });
};

exports.markRead = async (req, res) => {
  await Notification.update({ isRead: true }, { where: { userId: req.user.id, isRead: false } });
  res.json({ message: "Marked as read" });
};
