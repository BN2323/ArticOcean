const { fn, col, literal } = require("sequelize");
const { sequelize, Article, User, Like, Bookmark, Comment } = require("../models");
const { makeExcerpt, getReadTime } = require("../utils/articleText");
const { toQuery } = require("../utils/pagination");

const AUTHOR = { model: User, as: "author", attributes: ["id", "username", "name", "avatar"] };

const countPerArticle = async (Model, articleIds) => {
  const rows = await Model.findAll({
    attributes: ["articleId", [fn("COUNT", col("id")), "total"]],
    where: { articleId: articleIds },
    group: ["articleId"],
    raw: true,
  });
  return new Map(rows.map((r) => [r.articleId, Number(r.total)]));
};

const savedByUser = async (Model, articleIds, userId) => {
  if (!userId) return new Set();
  const rows = await Model.findAll({ attributes: ["articleId"], where: { articleId: articleIds, userId }, raw: true });
  return new Set(rows.map((r) => r.articleId));
};

const addDetails = async (articles, viewerId) => {
  if (!articles.length) return [];
  const ids = articles.map((a) => a.id);
  const [likes, bookmarks, comments, liked, bookmarked] = await Promise.all([
    countPerArticle(Like, ids),
    countPerArticle(Bookmark, ids),
    countPerArticle(Comment, ids),
    savedByUser(Like, ids, viewerId),
    savedByUser(Bookmark, ids, viewerId),
  ]);

  return articles.map((article) => {
    const { content, ...card } = article.toJSON();
    return {
      ...card,
      excerpt: makeExcerpt(content),
      readTime: getReadTime(content),
      totalLikes: likes.get(article.id) || 0,
      totalBookmarks: bookmarks.get(article.id) || 0,
      totalComments: comments.get(article.id) || 0,
      isLiked: liked.has(article.id),
      isBookmarked: bookmarked.has(article.id),
    };
  });
};

const table = (name) => sequelize.getQueryInterface().queryGenerator.quoteTable(name);
const ORDER = {
  latest: () => [["createdAt", "DESC"], ["id", "DESC"]],
  trending: () => [
    [literal(`(SELECT COUNT(*) FROM ${table(Like.getTableName())} AS l WHERE l.articleId = ${table("Article")}.id)`), "DESC"],
    ["createdAt", "DESC"],
    ["id", "DESC"],
  ],
};

const listArticles = async ({ where, viewerId, page, sort = "latest" }) => {
  const { rows, count } = await Article.findAndCountAll({ where, include: [AUTHOR], order: ORDER[sort](), ...toQuery(page) });
  return { rows: await addDetails(rows, viewerId), count };
};

const listSavedArticles = async (Model, { where, userId, page }) => {
  const { rows, count } = await Model.findAndCountAll({
    where: { userId },
    include: [{ model: Article, as: "article", required: true, where, include: [AUTHOR] }],
    order: [["createdAt", "DESC"], ["id", "DESC"]],
    ...toQuery(page),
  });
  return { rows: await addDetails(rows.map((r) => r.article), userId), count };
};

module.exports = { listArticles, listSavedArticles };
