const { DataTypes } = require("sequelize");

module.exports = (sequelize) =>
  sequelize.define("Block", {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    blockerId: { type: DataTypes.INTEGER, allowNull: false },
    blockedId: { type: DataTypes.INTEGER, allowNull: false },
  });
