const { Bookmark } = require("../models");
const HttpError = require("../utils/HttpError");
const { findVisibleArticle } = require("../utils/articleVisibility");

exports.bookmarkArticle = async (req, res) => {
  const article = await findVisibleArticle(req.valid.params.articleId, req.user.id);
  const [, created] = await Bookmark.findOrCreate({ where: { userId: req.user.id, articleId: article.id } });
  if (!created) throw new HttpError(400, "Already bookmarked");
  res.json({ message: "Article bookmarked" });
};

exports.unbookmarkArticle = async (req, res) => {
  const removed = await Bookmark.destroy({ where: { userId: req.user.id, articleId: req.valid.params.articleId } });
  if (!removed) throw new HttpError(404, "Bookmark not found");
  res.json({ message: "Article unbookmarked" });
};
