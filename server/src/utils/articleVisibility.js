const { Op } = require("sequelize");
const { Article } = require("../models");
const HttpError = require("./HttpError");

const isEnabled = () => "visibility" in Article.rawAttributes;

const checkVisibilityColumn = async () => {
  const columns = await Article.sequelize.getQueryInterface().describeTable(Article.getTableName());
  if (columns.visibility) return;

  Article.removeAttribute("visibility");
  console.warn(
    "The database is not up to date. The server works, but every article is public, and publishing as " +
      "Unlisted or Private is refused. To fix it, run: npm run migrate"
  );
};

const visibilityFields = (visibility) => {
  if (!visibility) return {};
  if (isEnabled()) return { visibility };
  if (visibility === "public") return {};
  throw new HttpError(503, "Unlisted and Private are not available until the server's database is updated. The article was not saved.");
};

const listedWhere = () => (isEnabled() ? { visibility: "public" } : {});

const visibleWhere = (userId) =>
  isEnabled() ? { [Op.or]: [{ visibility: { [Op.ne]: "private" } }, { authorId: userId }] } : {};

const findVisibleArticle = async (id, userId, options) => {
  const article = await Article.findByPk(id, options);
  const hidden = article && isEnabled() && article.visibility === "private" && article.authorId !== userId;
  if (!article || hidden) throw new HttpError(404, "Article not found");
  return article;
};

const findOwnArticle = async (id, userId) => {
  const article = await findVisibleArticle(id, userId);
  if (article.authorId !== userId) throw new HttpError(403, "You can only change your own articles");
  return article;
};

module.exports = { checkVisibilityColumn, visibilityFields, listedWhere, visibleWhere, findVisibleArticle, findOwnArticle };
