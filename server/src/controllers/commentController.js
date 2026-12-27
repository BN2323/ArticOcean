const { Comment, User } = require("../models");
const { visibleComments } = require("../services/comments");
const { checkNotBlockedBy } = require("../services/blocks");
const { notify } = require("../services/notify");
const HttpError = require("../utils/HttpError");
const { findVisibleArticle } = require("../utils/articleAccess");
const { toQuery, sendPage } = require("../utils/pagination");

const COMMENTER = { model: User, as: "commenter", attributes: ["id", "username", "name", "avatar"] };

const findParent = async (id, articleId) => {
  const parent = await Comment.findOne({ where: { id, articleId } });
  if (!parent) throw new HttpError(400, "The comment you're replying to isn't on this article");
  return parent;
};

exports.addComment = async (req, res) => {
  const article = await findVisibleArticle(req.valid.params.articleId, req.user.id);
  const { content, parentId } = req.valid.body;
  const userId = req.user.id;
  await checkNotBlockedBy(article.authorId, userId);
  const parent = parentId ? await findParent(parentId, article.id) : null;
  if (parent) await checkNotBlockedBy(parent.userId, userId);

  // One level only: a reply to a reply joins the same conversation.
  const { id } = await Comment.create({ content, articleId: article.id, userId, parentId: parent ? parent.parentId ?? parent.id : null });
  const about = { actorId: userId, articleId: article.id, commentId: id };
  if (parent) await notify({ ...about, userId: parent.userId, type: "reply" });
  if (parent?.userId !== article.authorId) await notify({ ...about, userId: article.authorId, type: "comment" });
  res.status(201).json(await Comment.findByPk(id, { include: [COMMENTER] }));
};

exports.getComments = async (req, res) => {
  const page = req.valid.query;
  const article = await findVisibleArticle(req.valid.params.articleId, req.user?.id);
  const comments = await Comment.findAndCountAll({
    where: visibleComments(article.id, req.user?.id),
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
