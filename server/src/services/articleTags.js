const { fn, col, literal } = require("sequelize");
const { sequelize, Article, Tag, ArticleTag } = require("../models");
const { listedWhere } = require("../utils/articleAccess");

const saveTags = async (article, names, transaction) => {
  if (!names) return;
  await Tag.bulkCreate(names.map((name) => ({ name })), { ignoreDuplicates: true, transaction });
  await article.setTags(await Tag.findAll({ where: { name: names }, transaction }), { transaction });
};

const tagsPerArticle = async (articleIds) => {
  const rows = await ArticleTag.findAll({
    where: { articleId: articleIds },
    include: [{ model: Tag, as: "tag" }],
    order: [[{ model: Tag, as: "tag" }, "name", "ASC"]],
  });
  return rows.reduce((map, row) => map.set(row.articleId, [...(map.get(row.articleId) ?? []), row.tag.name]), new Map());
};

const hasTag = (name) =>
  literal(
    `EXISTS (SELECT 1 FROM ArticleTags AS at JOIN Tags AS t ON t.id = at.tagId WHERE at.articleId = Article.id AND t.name = ${sequelize.escape(name)})`
  );

const popularTags = () =>
  Tag.findAll({
    attributes: ["name", [fn("COUNT", col("articles.id")), "articles"]],
    include: [{ model: Article, as: "articles", attributes: [], through: { attributes: [] }, where: listedWhere() }],
    group: ["Tag.id", "Tag.name"],
    order: [[literal("COUNT(`articles`.`id`)"), "DESC"], ["name", "ASC"]],
    limit: 20,
    subQuery: false,
    raw: true,
  });

module.exports = { saveTags, tagsPerArticle, hasTag, popularTags };
