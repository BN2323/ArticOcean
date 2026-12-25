const { Op } = require("sequelize");
const { Article } = require("../models");
const HttpError = require("./HttpError");

const PUBLISHED = { publishedAt: { [Op.ne]: null } };

const listedWhere = () => ({ ...PUBLISHED, visibility: "public" });

const visibleWhere = (userId) => ({
  [Op.or]: [{ ...PUBLISHED, visibility: { [Op.ne]: "private" } }, { authorId: userId }],
});

const findVisibleArticle = async (id, userId, options) => {
  const article = await Article.findByPk(id, options);
  const hidden = article && article.authorId !== userId && (!article.publishedAt || article.visibility === "private");
  if (!article || hidden) throw new HttpError(404, "Article not found");
  return article;
};

const findOwnArticle = async (id, userId) => {
  const article = await findVisibleArticle(id, userId);
  if (article.authorId !== userId) throw new HttpError(403, "You can only change your own articles");
  return article;
};

module.exports = { PUBLISHED, listedWhere, visibleWhere, findVisibleArticle, findOwnArticle };
