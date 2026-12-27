const { Sequelize } = require("sequelize");
const database = require("../config/database");
const defineUser = require("./user");
const defineArticle = require("./article");
const defineLike = require("./like");
const defineBookmark = require("./bookmark");
const defineFollow = require("./follower");
const defineComment = require("./comment");
const defineTag = require("./tag");
const defineArticleTag = require("./articleTag");
const defineEmailCode = require("./emailCode");
const defineBlock = require("./block");
const defineReport = require("./report");
const defineNotification = require("./notification");

const sequelize = new Sequelize(database.production);

const User = defineUser(sequelize);
const Article = defineArticle(sequelize);
const Like = defineLike(sequelize);
const Bookmark = defineBookmark(sequelize);
const Follow = defineFollow(sequelize);
const Comment = defineComment(sequelize);
const Tag = defineTag(sequelize);
const ArticleTag = defineArticleTag(sequelize);
const EmailCode = defineEmailCode(sequelize);
const Block = defineBlock(sequelize);
const Report = defineReport(sequelize);
const Notification = defineNotification(sequelize);

User.belongsToMany(User, {
  as: "followers",
  through: Follow,
  foreignKey: "followingId",
  otherKey: "followerId",
});

User.belongsToMany(User, {
  as: "following",
  through: Follow,
  foreignKey: "followerId",
  otherKey: "followingId",
});

User.hasMany(Article, { as: "articles", foreignKey: "authorId" });
Article.belongsTo(User, { as: "author", foreignKey: "authorId" });

User.belongsToMany(Article, {
  through: Like,
  as: "likedArticles",
  foreignKey: "userId",
});
Article.belongsToMany(User, {
  through: Like,
  as: "likers",
  foreignKey: "articleId",
});

User.belongsToMany(Article, {
  through: Bookmark,
  as: "bookmarkedArticles",
  foreignKey: "userId",
});
Article.belongsToMany(User, {
  through: Bookmark,
  as: "bookmarkers",
  foreignKey: "articleId",
});

Like.belongsTo(Article, { as: "article", foreignKey: "articleId" });
Bookmark.belongsTo(Article, { as: "article", foreignKey: "articleId" });

Article.hasMany(Comment, { as: "comments", foreignKey: "articleId" });
Comment.belongsTo(Article, { as: "article", foreignKey: "articleId" });

User.hasMany(Comment, { as: "comments", foreignKey: "userId" });
Comment.belongsTo(User, { as: "commenter", foreignKey: "userId" });

Article.belongsToMany(Tag, { through: ArticleTag, as: "tags", foreignKey: "articleId", otherKey: "tagId" });
Tag.belongsToMany(Article, { through: ArticleTag, as: "articles", foreignKey: "tagId", otherKey: "articleId" });
ArticleTag.belongsTo(Tag, { as: "tag", foreignKey: "tagId" });

Block.belongsTo(User, { as: "blocked", foreignKey: "blockedId" });
Report.belongsTo(User, { as: "reporter", foreignKey: "reporterId" });
Notification.belongsTo(User, { as: "actor", foreignKey: "actorId" });
Notification.belongsTo(Article, { as: "article", foreignKey: "articleId" });

module.exports = {
  sequelize,
  User,
  Article,
  Like,
  Bookmark,
  Follow,
  Comment,
  Tag,
  ArticleTag,
  EmailCode,
  Block,
  Report,
  Notification,
};
