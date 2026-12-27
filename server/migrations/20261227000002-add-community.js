module.exports = {
  async up(queryInterface, Sequelize) {
    const { INTEGER, STRING, BOOLEAN, DATE, literal } = Sequelize;
    const id = { type: INTEGER, autoIncrement: true, primaryKey: true };
    const times = { createdAt: { type: DATE, allowNull: false }, updatedAt: { type: DATE, allowNull: false } };
    const link = (model, allowNull = false) => ({
      type: INTEGER, allowNull, references: { model, key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
    });

    await queryInterface.sequelize.transaction(async (transaction) => {
      const create = (table, columns) => queryInterface.createTable(table, { id, ...columns, ...times }, { transaction });
      const index = (table, fields, name, options) => queryInterface.addIndex(table, fields, { name, transaction, ...options });

      await queryInterface.addColumn("Users", "isAdmin", { type: BOOLEAN, allowNull: false, defaultValue: false }, { transaction });
      await queryInterface.addColumn("Comments", "parentId", link("Comments", true), { transaction });
      await index("Comments", ["parentId"], "comments_parent");

      await create("Blocks", { blockerId: link("Users"), blockedId: link("Users") });
      await index("Blocks", ["blockerId", "blockedId"], "blocks_unique", { unique: true });
      await index("Blocks", ["blockedId"], "blocks_blocked");

      await create("Reports", {
        reporterId: link("Users"),
        type: { type: STRING(10), allowNull: false },
        targetId: { type: INTEGER, allowNull: false },
        reason: { type: STRING(10), allowNull: false },
        status: { type: STRING(10), allowNull: false, defaultValue: "open" },
      });
      await index("Reports", ["reporterId", "type", "targetId"], "reports_unique", { unique: true });
      await index("Reports", ["status", "id"], "reports_status");

      await create("Notifications", {
        userId: link("Users"),
        actorId: link("Users"),
        type: { type: STRING(10), allowNull: false },
        articleId: link("Articles", true),
        commentId: link("Comments", true),
        isRead: { type: BOOLEAN, allowNull: false, defaultValue: false },
      });
      await index("Notifications", ["userId", "id"], "notifications_user");
      await index("Notifications", ["userId"], "notifications_unread", { where: { isRead: false } });
      await index("Notifications", ["actorId"], "notifications_actor");
      await index("Notifications", ["articleId"], "notifications_article");
      await index("Notifications", ["commentId"], "notifications_comment");
      // Liking or following again must not notify twice.
      await index("Notifications", ["userId", "actorId", "type", literal('COALESCE("articleId", 0)')], "notifications_once", {
        unique: true, where: { type: ["like", "follow"] },
      });
    });
  },

  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      for (const table of ["Notifications", "Reports", "Blocks"]) await queryInterface.dropTable(table, { transaction });
      await queryInterface.removeColumn("Comments", "parentId", { transaction });
      await queryInterface.removeColumn("Users", "isAdmin", { transaction });
    });
  },
};
