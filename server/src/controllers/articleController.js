const { sequelize, Article, User, Like, Bookmark, Comment } = require("../models");
const cloudinary = require("../utils/cloudinary");
const { saveTags, tagsPerArticle } = require("../services/articleTags");
const { followedByUser } = require("../services/follows");
const { visibleComments } = require("../services/comments");
const HttpError = require("../utils/HttpError");
const { cleanHtml, isBlank, makeExcerpt, getReadTime } = require("../utils/articleText");
const { findVisibleArticle, findOwnArticle } = require("../utils/articleAccess");
const { toQuery, sendPage } = require("../utils/pagination");

const saveThumbnail = async (thumbnail) => {
  if (!thumbnail?.startsWith("data:image/")) return thumbnail;
  const { secure_url } = await cloudinary.uploader.upload(thumbnail, { folder: "thumbnails" });
  return secure_url;
};

const toFields = async ({ title, content, thumbnail, visibility }) => {
  const fields = {};
  if (title !== undefined) fields.title = title;
  if (visibility !== undefined) fields.visibility = visibility;
  if (content !== undefined) {
    fields.content = cleanHtml(content);
    fields.excerpt = makeExcerpt(fields.content);
  }
  if (thumbnail !== undefined) fields.thumbnail = await saveThumbnail(thumbnail);
  return fields;
};

const checkReady = ({ title, content }) => {
  if (!title) throw new HttpError(400, "Title is required");
  if (isBlank(content)) throw new HttpError(400, "Content is required");
};

// The article and its tags are saved together or not at all.
const save = (article, tags) =>
  sequelize.transaction(async (transaction) => {
    await article.save({ transaction });
    await saveTags(article, tags, transaction);
  });

const sendArticle = async (res, article, status = 200) => {
  const tags = await tagsPerArticle([article.id]);
  res.status(status).json({ ...article.toJSON(), tags: tags.get(article.id) || [] });
};

exports.createArticle = async (req, res) => {
  const article = Article.build({ ...(await toFields(req.valid.body)), authorId: req.user.id, publishedAt: new Date() });
  checkReady(article);
  await save(article, req.valid.body.tags);
  await sendArticle(res, article, 201);
};

exports.createDraft = async (req, res) => {
  const article = Article.build({ ...(await toFields({ title: "", content: "", ...req.valid.body })), authorId: req.user.id });
  await save(article, req.valid.body.tags);
  await sendArticle(res, article, 201);
};

exports.getDrafts = async (req, res) => {
  const { query } = req.valid;
  const { rows, count } = await Article.findAndCountAll({
    where: { authorId: req.user.id, publishedAt: null },
    attributes: ["id", "title", "excerpt", "thumbnail", "visibility", "createdAt", "updatedAt"],
    order: [["updatedAt", "DESC"], ["id", "DESC"]],
    ...toQuery(query),
  });
  sendPage(res, { rows, count }, query);
};

exports.publishArticle = async (req, res) => {
  const article = await findOwnArticle(req.valid.params.id, req.user.id);
  if (article.publishedAt) throw new HttpError(400, "Already published");
  checkReady(article);
  await article.update({ publishedAt: new Date() });
  await sendArticle(res, article);
};

exports.getArticle = async (req, res) => {
  const viewerId = req.user?.id;
  const article = await findVisibleArticle(req.valid.params.id, viewerId, {
    include: [{ model: User, as: "author", attributes: ["id", "username", "name", "avatar", "bio"] }],
  });

  const articleId = article.id;
  const mine = viewerId && { where: { articleId, userId: viewerId } };
  const [comments, tags, likeCount, bookmarkCount, liked, bookmarked, followed] = await Promise.all([
    Comment.findAll({
      where: visibleComments(articleId, viewerId),
      include: [{ model: User, as: "commenter", attributes: ["id", "username", "name", "avatar"] }],
      order: [["createdAt", "ASC"], ["id", "ASC"]],
    }),
    tagsPerArticle([articleId]),
    Like.count({ where: { articleId } }),
    Bookmark.count({ where: { articleId } }),
    mine && Like.count(mine),
    mine && Bookmark.count(mine),
    followedByUser([article.authorId], viewerId),
  ]);

  const details = article.toJSON();
  res.json({
    ...details,
    author: { ...details.author, isFollowed: followed.has(article.authorId) },
    tags: tags.get(articleId) || [],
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
  article.set(await toFields(req.valid.body));
  if (article.publishedAt) checkReady(article);
  await save(article, req.valid.body.tags);
  await sendArticle(res, article);
};

exports.deleteArticle = async (req, res) => {
  const article = await findOwnArticle(req.valid.params.id, req.user.id);
  await article.destroy();
  res.json({ message: "Article deleted" });
};
