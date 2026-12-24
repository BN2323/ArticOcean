const { Op } = require("sequelize");
const { Article } = require("../models");

const VISIBILITIES = ["public", "unlisted", "private"];

// False when the database has no visibility column yet (see checkVisibilityColumn): every article is then public.
const isEnabled = () => "visibility" in Article.rawAttributes;

// Run once at startup. Only reads the table; it never changes the database.
const checkVisibilityColumn = async () => {
  const table = Article.getTableName();
  const columns = await Article.sequelize.getQueryInterface().describeTable(table);
  if (columns.visibility) return;

  Article.removeAttribute("visibility");
  console.warn(
    `The ${table} table has no visibility column. The server works, but every article is public, ` +
      "and publishing as Unlisted or Private is refused. To turn it on, run this in MySQL and restart the server:\n" +
      `ALTER TABLE \`${table}\` ADD COLUMN \`visibility\` ENUM('public','unlisted','private') NOT NULL DEFAULT 'public';`
  );
};

// Checks the visibility sent by the editor. Returns { visibility }, or { status, message } to refuse the request.
const parseVisibility = (value) => {
  if (value === undefined) return {};

  const visibility = String(value).toLowerCase();
  if (!VISIBILITIES.includes(visibility)) {
    return { status: 400, message: "Visibility must be Public, Unlisted or Private." };
  }
  if (isEnabled()) return { visibility };
  if (visibility === "public") return {};
  return {
    status: 503,
    message: "Unlisted and Private are not available until the server's database is updated. The article was not saved.",
  };
};

// Conditions for feeds and other lists of articles to discover.
const listedWhere = () => (isEnabled() ? { visibility: "public" } : {});

// Conditions for a user's own saved lists: all but other people's private articles.
const visibleWhere = (userId) =>
  isEnabled() ? { [Op.or]: [{ visibility: { [Op.ne]: "private" } }, { authorId: userId }] } : {};

const isListed = (article) => !isEnabled() || article.visibility === "public";

// Like findByPk, but someone else's private article counts as not found.
const findVisibleArticle = async (id, userId, options) => {
  const article = await Article.findByPk(id, options);
  if (!article) return null;
  if (isEnabled() && article.visibility === "private" && article.authorId !== userId) return null;
  return article;
};

module.exports = {
  checkVisibilityColumn,
  parseVisibility,
  listedWhere,
  visibleWhere,
  isListed,
  findVisibleArticle,
};
