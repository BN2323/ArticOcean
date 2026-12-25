module.exports = {
  async up(queryInterface, Sequelize) {
    const columns = await queryInterface.describeTable("Articles");
    if (!columns.visibility) {
      await queryInterface.addColumn("Articles", "visibility", {
        type: Sequelize.ENUM("public", "unlisted", "private"),
        allowNull: false,
        defaultValue: "public",
      });
    }
    await queryInterface.changeColumn("Articles", "content", { type: Sequelize.TEXT("medium"), allowNull: false });
    await queryInterface.addIndex("Articles", ["visibility", "createdAt"], { name: "articles_visibility_created" });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeIndex("Articles", "articles_visibility_created");
    await queryInterface.changeColumn("Articles", "content", { type: Sequelize.TEXT, allowNull: false });
    await queryInterface.removeColumn("Articles", "visibility");
  },
};
