const { Comment, User } = require("../models");
const HttpError = require("../utils/HttpError");
const { findVisibleArticle } = require("../utils/articleVisibility");
const { toQuery, sendPage } = require("../utils/pagination");

const COMMENTER = { model: User, as: "commenter", attributes: ["id", "username", "name", "avatar"] };

exports.addComment = async (req, res) => {
  const article = await findVisibleArticle(req.valid.params.articleId, req.user.id);
  const { id } = await Comment.create({ content: req.valid.body.content, articleId: article.id, userId: req.user.id });
  res.status(201).json(await Comment.findByPk(id, { include: [COMMENTER] }));
};

exports.getComments = async (req, res) => {
  const page = req.valid.query;
  const article = await findVisibleArticle(req.valid.params.articleId, req.user?.id);
  const comments = await Comment.findAndCountAll({
    where: { articleId: article.id },
    include: [COMMENTER],
    order: [["createdAt", "ASC"], ["id", "ASC"]],
    ...toQuery(page),
  });
  sendPage(res, comments, page);
};

exports.deleteComment = async (req, res) => {
  const comment = await Comment.findByPk(req.valid.params.commentId);
  if (!comment) throw new HttpError(404, "Comment not found");
  if (comment.userId !== req.user.id) throw new HttpError(403, "You can only delete your own comment");
  await comment.destroy();
  res.json({ message: "Comment deleted successfully" });
};
