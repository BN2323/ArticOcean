const { Article, User, Like, Bookmark , Comment} = require("../models");
const generateExcerpt = require("../utils/generateExcerpt");
const cloudinary = require('../utils/cloudinary');
const getReadTime = require("../utils/getReadTime");
const sendServerError = require("../utils/sendServerError");
const { parseVisibility, listedWhere, findVisibleArticle } = require("../utils/articleVisibility");

// exports.createArticle = async (req, res) => {
//   try {
//     const { title, content, thumbnail } = req.body;
//     const excerpt = generateExcerpt(content); // Generate excerpt from content
//     const article = await Article.create({ title, excerpt, content, thumbnail, authorId: req.user.id });
//     console.log("Article created:", article.toJSON());
//     res.status(201).json(article);
//   } catch (error) {
//     res.status(500).json({ message: "Error creating article", error });
//   }
// };

exports.createArticle = async (req, res) => {
  try {
    const { title, content, thumbnail } = req.body;

    const { visibility, status, message } = parseVisibility(req.body.visibility);
    if (status) return res.status(status).json({ message });

    let uploadedThumbnailUrl = '';

    if (thumbnail && thumbnail.startsWith('data:image')) {
      // Upload base64 string to Cloudinary
      const uploadRes = await cloudinary.uploader.upload(thumbnail, {
        folder: 'thumbnails',
      });
      uploadedThumbnailUrl = uploadRes.secure_url;
    } else {
      uploadedThumbnailUrl = thumbnail; // assume it's already a valid URL
    }

    const excerpt = generateExcerpt(content);
    const article = await Article.create({
      title,
      excerpt,
      content,
      thumbnail: uploadedThumbnailUrl,
      visibility,
      authorId: req.user.id,
    });

    res.status(201).json(article);
  } catch (error) {
    // The raw error can hold the article body, so log only what kind of error it was.
    console.error("Error creating article:", error.name, error.original?.code ?? error.code ?? error.http_code);
    res.status(500).json({ message: "Error creating article" });
  }
};

exports.getArticle = async (req, res) => {
  try {
    console.log("Fetching article with ID:", req.params.id);
    console.log("Current user ID:", req.user?.id);
    const article = await findVisibleArticle(req.params.id, req.user.id, {
      include: [
        {
          model: Comment,
          as: "comments", // must match the association alias
          include: [
            {
              model: User,
              as: "commenter", // must match the alias
              attributes: ["id", "username", "name", "avatar"],
            },
          ],
          order: [["createdAt", "ASC"]],
        },
        {
          model: User,
          as: "author",
          attributes: ["id", "username", "name", "avatar"],
        },
        {
          model: User,
          as: "likers", // users who liked
          required: false,
          attributes: ["id"],
          through: {
            attributes: ["id"],
          },
        },
        {
          model: User,
          as: "bookmarkers", // users who bookmarked
          required: false,
          attributes: ["id"],
          through: {
            attributes: ["id"],
          },
        },
      ],
    });

    if (!article) return res.status(404).json({ message: "Article not found" });

    const articleJSON = article.toJSON();

    // Count total likes and bookmarks
    articleJSON.likeCount = articleJSON.likers ? articleJSON.likers.length : 0;
    articleJSON.bookmarkCount = articleJSON.bookmarkers ? articleJSON.bookmarkers.length : 0;

    // Check if current user liked or bookmarked
    articleJSON.isLiked = articleJSON.likers && articleJSON.likers.some(user => user.id === req.user.id);
    articleJSON.isBookmarked = articleJSON.bookmarkers && articleJSON.bookmarkers.some(user => user.id === req.user.id);

    articleJSON.readTime = getReadTime(articleJSON.content);

    // Remove user arrays to keep response clean
    delete articleJSON.likers;
    delete articleJSON.bookmarkers;

    res.json(articleJSON);
  } catch (error) {
    sendServerError(res, "Error fetching article", error);
  }
};

exports.updateArticle = async (req, res) => {
  try {
    const article = await findVisibleArticle(req.params.id, req.user.id);
    if (!article) return res.status(404).json({ message: "Article not found" });
    if (article.authorId !== req.user.id) return res.status(403).json({ message: "Forbidden" });

    const { title, content, thumbnail } = req.body;
    const { visibility, status, message } = parseVisibility(req.body.visibility);
    if (status) return res.status(status).json({ message });

    await article.update({ title, content, thumbnail, ...(visibility && { visibility }) });
    res.json(article);
  } catch (error) {
    sendServerError(res, "Error updating article", error);
  }
};

exports.deleteArticle = async (req, res) => {
  try {
    const article = await findVisibleArticle(req.params.id, req.user.id);
    if (!article) return res.status(404).json({ message: "Article not found" });
    if (article.authorId !== req.user.id) return res.status(403).json({ message: "Forbidden" });

    await article.destroy();
    res.json({ message: "Article deleted" });
  } catch (error) {
    sendServerError(res, "Error deleting article", error);
  }
};

exports.getArticlesByUser = async (req, res) => {
  try {
    const articles = await Article.findAll({
      where: { authorId: req.params.userId, ...listedWhere() },
      include: [{ model: User, as: "author", attributes: ["id", "username", "name", "avatar"] }],
      order: [["createdAt", "DESC"]],
    });
    res.json(articles);
  } catch (error) {
    sendServerError(res, "Error fetching articles", error);
  }
};

