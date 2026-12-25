module.exports = {
  async up(queryInterface, Sequelize) {
    const { INTEGER, STRING, TEXT, DATE } = Sequelize;
    const id = { type: INTEGER, autoIncrement: true, primaryKey: true };
    const times = { createdAt: { type: DATE, allowNull: false }, updatedAt: { type: DATE, allowNull: false } };
    const link = (model, onDelete = "CASCADE") => ({
      type: INTEGER,
      references: { model, key: "id" },
      onDelete,
      onUpdate: "CASCADE",
    });

    // Databases made before migrations existed already have these tables.
    const existing = (await queryInterface.showAllTables()).map((t) => (t.tableName ?? t).toLowerCase());
    const create = async (name, columns, unique) => {
      if (existing.includes(name.toLowerCase())) return;
      await queryInterface.createTable(name, { id, ...columns, ...times }, unique && { uniqueKeys: { [`${name}_unique`]: { fields: unique } } });
    };

    await create("Users", {
      username: { type: STRING, allowNull: false, unique: true },
      email: { type: STRING, allowNull: false, unique: true },
      password: { type: STRING, allowNull: false },
      name: { type: STRING, allowNull: false },
      bio: TEXT,
      avatar: STRING,
      location: STRING,
      joinDate: DATE,
      website: STRING,
    });
    await create("Articles", {
      excerpt: TEXT,
      title: { type: STRING, allowNull: false },
      content: { type: TEXT, allowNull: false },
      thumbnail: STRING,
      authorId: link("Users", "SET NULL"),
    });
    await create("Likes", { userId: link("Users"), articleId: link("Articles") }, ["userId", "articleId"]);
    await create("Bookmarks", { userId: link("Users"), articleId: link("Articles") }, ["userId", "articleId"]);
    await create("Follows", { followerId: link("Users"), followingId: link("Users") }, ["followerId", "followingId"]);
    await create("Comments", {
      content: { type: TEXT, allowNull: false },
      articleId: link("Articles", "SET NULL"),
      userId: link("Users", "SET NULL"),
    });
  },

  async down(queryInterface) {
    for (const table of ["Comments", "Follows", "Bookmarks", "Likes", "Articles", "Users"]) {
      await queryInterface.dropTable(table);
    }
  },
};
