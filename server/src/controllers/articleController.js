const { Article, User, Like, Bookmark, Comment } = require("../models");
const cloudinary = require("../utils/cloudinary");
const { cleanHtml, makeExcerpt, getReadTime } = require("../utils/articleText");
const { visibilityFields, findVisibleArticle, findOwnArticle } = require("../utils/articleVisibility");

const saveThumbnail = async (thumbnail) => {
  if (!thumbnail?.startsWith("data:image/")) return thumbnail;
  const { secure_url } = await cloudinary.uploader.upload(thumbnail, { folder: "thumbnails" });
  return secure_url;
};

const toFields = async ({ title, content, thumbnail, visibility }) => {
  const fields = { ...visibilityFields(visibility) };
  if (title !== undefined) fields.title = title;
  if (content !== undefined) {
    fields.content = cleanHtml(content);
    fields.excerpt = makeExcerpt(fields.content);
  }
  if (thumbnail !== undefined) fields.thumbnail = await saveThumbnail(thumbnail);
  return fields;
};

exports.createArticle = async (req, res) => {
  const article = await Article.create({ ...(await toFields(req.valid.body)), authorId: req.user.id });
  res.status(201).json(article);
};

exports.getArticle = async (req, res) => {
  const viewerId = req.user?.id;
  const article = await findVisibleArticle(req.valid.params.id, viewerId, {
    include: [{ model: User, as: "author", attributes: ["id", "username", "name", "avatar", "bio"] }],
  });

  const articleId = article.id;
  const mine = viewerId && { where: { articleId, userId: viewerId } };
  const [comments, likeCount, bookmarkCount, liked, bookmarked] = await Promise.all([
    Comment.findAll({
      where: { articleId },
      include: [{ model: User, as: "commenter", attributes: ["id", "username", "name", "avatar"] }],
      order: [["createdAt", "ASC"], ["id", "ASC"]],
    }),
    Like.count({ where: { articleId } }),
    Bookmark.count({ where: { articleId } }),
    mine && Like.count(mine),
    mine && Bookmark.count(mine),
  ]);

  res.json({
    ...article.toJSON(),
    comments,
    likeCount,
    bookmarkCount,
    isLiked: Boolean(liked),
    isBookmarked: Boolean(bookmarked),
    readTime: getReadTime(article.content),
  });
};

exports.updateArticle = async (req, res) => {
  const article = await findOwnArticle(req.valid.params.id, req.user.id);
  await article.update(await toFields(req.valid.body));
  res.json(article);
};

exports.deleteArticle = async (req, res) => {
  const article = await findOwnArticle(req.valid.params.id, req.user.id);
  await article.destroy();
  res.json({ message: "Article deleted" });
};
