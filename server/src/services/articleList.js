const { Op, fn, col, literal } = require("sequelize");
const { Article, User, Like, Bookmark, Comment } = require("../models");
const { tagsPerArticle, hasTag } = require("./articleTags");
const { followedByUser } = require("./follows");
const { notBlocked } = require("./blocks");
const { makeExcerpt, getReadTime } = require("../utils/articleText");
const { toQuery } = require("../utils/pagination");
const cursors = require("../utils/cursor");

const AUTHOR = { model: User, as: "author", attributes: ["id", "username", "name", "avatar"], required: true };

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
  const [likes, bookmarks, comments, tags, liked, bookmarked, followed] = await Promise.all([
    countPerArticle(Like, ids),
    countPerArticle(Bookmark, ids),
    countPerArticle(Comment, ids),
    tagsPerArticle(ids),
    savedByUser(Like, ids, viewerId),
    savedByUser(Bookmark, ids, viewerId),
    followedByUser(articles.map((a) => a.authorId), viewerId),
  ]);

  return articles.map((article) => {
    const { content, ...card } = article.toJSON();
    return {
      ...card,
      author: { ...card.author, isFollowed: followed.has(article.authorId) },
      excerpt: makeExcerpt(content),
      readTime: getReadTime(content),
      tags: tags.get(article.id) || [],
      totalLikes: likes.get(article.id) || 0,
      totalBookmarks: bookmarks.get(article.id) || 0,
      totalComments: comments.get(article.id) || 0,
      isLiked: liked.has(article.id),
      isBookmarked: bookmarked.has(article.id),
    };
  });
};

const matches = (q) => {
  const pattern = { [Op.iLike]: `%${q.replace(/[\\%_]/g, "\\$&")}%` };
  return { [Op.or]: ["title", "excerpt", "$author.name$", "$author.username$"].map((field) => ({ [field]: pattern })) };
};

const filters = ({ q, tag }) => [...(q ? [matches(q)] : []), ...(tag ? [hasTag(tag)] : [])];

const after = ({ publishedAt, id }) => ({
  [Op.or]: [{ publishedAt: { [Op.lt]: publishedAt } }, { publishedAt, id: { [Op.lt]: id } }],
});

const LATEST = [["publishedAt", "DESC"], ["id", "DESC"]];
const TRENDING = [[literal('(SELECT COUNT(*) FROM "Likes" AS l WHERE l."articleId" = "Article".id)'), "DESC"], ...LATEST];

const listArticles = async ({ where, viewerId, query }) => {
  const { cursor, limit, sort = "latest" } = query;
  const all = { [Op.and]: [where, notBlocked(viewerId, '"Article"."authorId"'), ...filters(query)] };

  // One extra row shows whether there is more to load.
  const [rows, count] = await Promise.all([
    Article.findAll({
      where: cursor ? { [Op.and]: [all, after(cursor)] } : all,
      include: [AUTHOR],
      order: sort === "trending" ? TRENDING : LATEST,
      limit: limit + 1,
      offset: cursor ? 0 : toQuery(query).offset,
    }),
    cursor ? undefined : Article.count({ where: all, include: [AUTHOR] }),
  ]);

  const shown = rows.slice(0, limit);
  const hasMore = rows.length > limit && sort === "latest";
  return { rows: await addDetails(shown, viewerId), count, nextCursor: hasMore ? cursors.make(shown.at(-1)) : undefined };
};

const listSavedArticles = async (Model, { where, userId, query }) => {
  const { rows, count } = await Model.findAndCountAll({
    where: { [Op.and]: [{ userId }, notBlocked(userId, '"article"."authorId"')] },
    include: [{ model: Article, as: "article", required: true, where, include: [AUTHOR] }],
    order: [["createdAt", "DESC"], ["id", "DESC"]],
    ...toQuery(query),
  });
  return { rows: await addDetails(rows.map((r) => r.article), userId), count };
};

module.exports = { listArticles, listSavedArticles };
