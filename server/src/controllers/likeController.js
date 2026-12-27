const { Like } = require("../models");
const { notify } = require("../services/notify");
const HttpError = require("../utils/HttpError");
const { findVisibleArticle } = require("../utils/articleAccess");

exports.likeArticle = async (req, res) => {
  const article = await findVisibleArticle(req.valid.params.articleId, req.user.id);
  const [, created] = await Like.findOrCreate({ where: { userId: req.user.id, articleId: article.id } });
  if (!created) throw new HttpError(400, "Already liked");
  await notify({ userId: article.authorId, actorId: req.user.id, type: "like", articleId: article.id });
  res.json({ message: "Article liked" });
};

exports.unlikeArticle = async (req, res) => {
  const removed = await Like.destroy({ where: { userId: req.user.id, articleId: req.valid.params.articleId } });
  if (!removed) throw new HttpError(404, "Like not found");
  res.json({ message: "Article unliked" });
};
