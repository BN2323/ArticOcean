const { DataTypes } = require("sequelize");

module.exports = (sequelize) =>
  sequelize.define("Report", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    reporterId: { type: DataTypes.INTEGER, allowNull: false },
    type: { type: DataTypes.STRING(10), allowNull: false },
    targetId: { type: DataTypes.INTEGER, allowNull: false },
    reason: { type: DataTypes.STRING(10), allowNull: false },
    status: { type: DataTypes.STRING(10), allowNull: false, defaultValue: "open" },
  });
