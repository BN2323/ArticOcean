const { Bookmark } = require("../models");
const sendServerError = require("../utils/sendServerError");
const { findVisibleArticle } = require("../utils/articleVisibility");

exports.bookmarkArticle = async (req, res) => {
  try {
    const article = await findVisibleArticle(req.params.articleId, req.user.id);
    if (!article) return res.status(404).json({ message: "Article not found" });

    const [bookmark, created] = await Bookmark.findOrCreate({
      where: { userId: req.user.id, articleId: article.id },
    });
    if (!created) {
      return res.status(400).json({ message: "Already bookmarked" });
    }
    res.json({ message: "Article bookmarked" });
  } catch (error) {
    sendServerError(res, "Error bookmarking article", error);
  }
};

exports.unbookmarkArticle = async (req, res) => {
  try {
    const bookmark = await Bookmark.findOne({ where: { userId: req.user.id, articleId: req.params.articleId } });
    if (!bookmark) return res.status(404).json({ message: "Bookmark not found" });

    await bookmark.destroy();
    res.json({ message: "Article unbookmarked" });
  } catch (error) {
    sendServerError(res, "Error unbookmarking article", error);
  }
};
