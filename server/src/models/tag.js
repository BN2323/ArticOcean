const { DataTypes } = require("sequelize");

module.exports = (sequelize) =>
  sequelize.define("Tag", { name: { type: DataTypes.STRING(30), allowNull: false, unique: true } }, { timestamps: false });
