const { sequelize, Report, User, Article, Comment } = require("../models");
const HttpError = require("../utils/HttpError");
const { findVisibleArticle } = require("../utils/articleAccess");
const { toQuery, sendPage } = require("../utils/pagination");

const findOwnerId = async (type, id, viewerId) => {
  if (type === "article") return (await findVisibleArticle(id, viewerId)).authorId;
  if (type === "comment") {
    const comment = await Comment.findByPk(id);
    if (!comment) throw new HttpError(404, "Comment not found");
    await findVisibleArticle(comment.articleId, viewerId);
    return comment.userId;
  }
  if (!(await User.count({ where: { id } }))) throw new HttpError(404, "User not found");
  return id;
};

exports.createReport = async (req, res) => {
  const { type, id, reason } = req.valid.body;
  if ((await findOwnerId(type, id, req.user.id)) === req.user.id) throw new HttpError(400, "You can't report yourself");
  await Report.bulkCreate([{ reporterId: req.user.id, type, targetId: id, reason }], { ignoreDuplicates: true });
  res.status(201).json({ message: "Thanks. We'll take a look." });
};

const MODELS = {
  article: { model: Article, attributes: ["id", "title", "excerpt", "authorId"] },
  comment: { model: Comment, attributes: ["id", "content", "articleId", "userId"] },
  user: { model: User, attributes: ["id", "username", "name", "bio"] },
};

exports.getReports = async (req, res) => {
  const { query } = req.valid;
  const { rows, count } = await Report.findAndCountAll({
    where: { status: query.status },
    include: [{ model: User, as: "reporter", attributes: ["id", "username", "name", "avatar"] }],
    order: [["id", "ASC"]],
    ...toQuery(query),
  });

  const targets = new Map();
  for (const [type, { model, attributes }] of Object.entries(MODELS)) {
    const ids = rows.filter((r) => r.type === type).map((r) => r.targetId);
    if (ids.length) for (const found of await model.findAll({ where: { id: ids }, attributes })) targets.set(`${type}:${found.id}`, found);
  }
  sendPage(res, { rows: rows.map((r) => ({ ...r.toJSON(), target: targets.get(`${r.type}:${r.targetId}`) ?? null })), count }, query);
};

// Closes every report about the same thing, so it is only reviewed once.
exports.closeReport = async (req, res) => {
  const { action } = req.valid.body;
  const report = await Report.findByPk(req.valid.params.id);
  if (!report) throw new HttpError(404, "Report not found");
  const { type, targetId } = report;
  if (action === "remove" && type === "user") throw new HttpError(400, "Only articles and comments can be removed");

  await sequelize.transaction(async (transaction) => {
    if (action === "remove") await MODELS[type].model.destroy({ where: { id: targetId }, transaction });
    await Report.update({ status: action === "remove" ? "removed" : "dismissed" }, { where: { type, targetId, status: "open" }, transaction });
  });
  res.json({ message: action === "remove" ? "Removed" : "Dismissed" });
};
