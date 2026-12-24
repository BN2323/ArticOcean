const { Like } = require("../models");
const sendServerError = require("../utils/sendServerError");
const { findVisibleArticle } = require("../utils/articleVisibility");

exports.likeArticle = async (req, res) => {
  try {
    const article = await findVisibleArticle(req.params.articleId, req.user.id);
    if (!article) return res.status(404).json({ message: "Article not found" });

    const [like, created] = await Like.findOrCreate({
      where: { userId: req.user.id, articleId: article.id },
    });
    if (!created) {
      return res.status(400).json({ message: "Already liked" });
    }
    console.log("Like created:", like);
    console.log("Created", created);
    res.json({ message: "Article liked" });
  } catch (error) {
    sendServerError(res, "Error liking article", error);
  }
};

exports.unlikeArticle = async (req, res) => {
  try {
    const like = await Like.findOne({ where: { userId: req.user.id, articleId: req.params.articleId } });
    if (!like) return res.status(404).json({ message: "Like not found" });

    await like.destroy();
    res.json({ message: "Article unliked" });
  } catch (error) {
    sendServerError(res, "Error unliking article", error);
  }
};
