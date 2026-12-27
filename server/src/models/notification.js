const { DataTypes } = require("sequelize");

module.exports = (sequelize) =>
  sequelize.define("Notification", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    actorId: { type: DataTypes.INTEGER, allowNull: false },
    type: { type: DataTypes.STRING(10), allowNull: false },
    articleId: DataTypes.INTEGER,
    commentId: DataTypes.INTEGER,
    isRead: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  });
