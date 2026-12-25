module.exports = {
  async up(queryInterface, Sequelize) {
    const { DATE, INTEGER } = Sequelize;
    await queryInterface.addColumn("Articles", "publishedAt", { type: DATE, allowNull: true });
    await queryInterface.sequelize.query("UPDATE Articles SET publishedAt = createdAt");
    await queryInterface.addIndex("Articles", ["visibility", "publishedAt", "id"], { name: "articles_feed" });
    await queryInterface.removeIndex("Articles", "articles_visibility_created");

    await queryInterface.createTable("Tags", {
      id: { type: INTEGER, autoIncrement: true, primaryKey: true },
      // Khmer letters that MySQL normally treats as equal must stay different tags.
      name: { type: "VARCHAR(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin", allowNull: false, unique: true },
    });
    const link = (model) => ({
      type: INTEGER,
      primaryKey: true,
      references: { model, key: "id" },
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    });
    await queryInterface.createTable("ArticleTags", { articleId: link("Articles"), tagId: link("Tags") });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("ArticleTags");
    await queryInterface.dropTable("Tags");
    await queryInterface.addIndex("Articles", ["visibility", "createdAt"], { name: "articles_visibility_created" });
    await queryInterface.removeIndex("Articles", "articles_feed");
    await queryInterface.removeColumn("Articles", "publishedAt");
  },
};
