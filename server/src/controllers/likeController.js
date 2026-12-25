const { Like } = require("../models");
const HttpError = require("../utils/HttpError");
const { findVisibleArticle } = require("../utils/articleVisibility");

exports.likeArticle = async (req, res) => {
  const article = await findVisibleArticle(req.valid.params.articleId, req.user.id);
  const [, created] = await Like.findOrCreate({ where: { userId: req.user.id, articleId: article.id } });
  if (!created) throw new HttpError(400, "Already liked");
  res.json({ message: "Article liked" });
};

exports.unlikeArticle = async (req, res) => {
  const removed = await Like.destroy({ where: { userId: req.user.id, articleId: req.valid.params.articleId } });
  if (!removed) throw new HttpError(404, "Like not found");
  res.json({ message: "Article unliked" });
};
