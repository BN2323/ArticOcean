const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  return sequelize.define("Like", {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
  });
};
