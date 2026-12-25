const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  return sequelize.define("Bookmark", {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
  });
};
