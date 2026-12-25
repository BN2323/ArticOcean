const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  return sequelize.define("Follow", {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
  });
};
