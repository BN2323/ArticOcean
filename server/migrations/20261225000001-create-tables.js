module.exports = {
  async up(queryInterface, Sequelize) {
    const { INTEGER, STRING, TEXT, DATE, ENUM, fn, col } = Sequelize;
    const id = { type: INTEGER, autoIncrement: true, primaryKey: true };
    const times = { createdAt: { type: DATE, allowNull: false }, updatedAt: { type: DATE, allowNull: false } };
    const link = (model, options) => ({
      type: INTEGER,
      references: { model, key: "id" },
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
      ...options,
    });
    const required = { allowNull: false };
    const inPair = { primaryKey: true };

    await queryInterface.createTable("Users", {
      id,
      username: { type: STRING, allowNull: false },
      email: { type: STRING, allowNull: false },
      password: { type: STRING, allowNull: false },
      name: { type: STRING, allowNull: false },
      bio: TEXT,
      avatar: STRING,
      location: STRING,
      joinDate: DATE,
      website: STRING,
      ...times,
    });
    await queryInterface.createTable("Articles", {
      id,
      title: { type: STRING, allowNull: false },
      excerpt: TEXT,
      content: { type: TEXT, allowNull: false },
      thumbnail: STRING,
      visibility: { type: ENUM("public", "unlisted", "private"), allowNull: false, defaultValue: "public" },
      publishedAt: DATE,
      authorId: link("Users", { onDelete: "SET NULL" }),
      ...times,
    });
    await queryInterface.createTable("Comments", {
      id,
      content: { type: TEXT, allowNull: false },
      articleId: link("Articles", required),
      userId: link("Users", required),
      ...times,
    });
    await queryInterface.createTable("Likes", { id, userId: link("Users", required), articleId: link("Articles", required), ...times });
    await queryInterface.createTable("Bookmarks", { id, userId: link("Users", required), articleId: link("Articles", required), ...times });
    await queryInterface.createTable("Follows", { id, followerId: link("Users", required), followingId: link("Users", required), ...times });
    await queryInterface.createTable("Tags", { id, name: { type: STRING(30), allowNull: false } });
    await queryInterface.createTable("ArticleTags", { articleId: link("Articles", inPair), tagId: link("Tags", inPair) });

    const index = (table, fields, name, unique = false) => queryInterface.addIndex(table, fields, { name, unique });
    await index("Users", [fn("lower", col("username"))], "users_username_unique", true);
    await index("Users", [fn("lower", col("email"))], "users_email_unique", true);
    await index("Likes", ["userId", "articleId"], "likes_unique", true);
    await index("Bookmarks", ["userId", "articleId"], "bookmarks_unique", true);
    await index("Follows", ["followerId", "followingId"], "follows_unique", true);
    await index("Tags", ["name"], "tags_name_unique", true);

    await index("Articles", ["visibility", "publishedAt", "id"], "articles_feed");
    await index("Articles", ["authorId"], "articles_author");
    await index("Comments", ["articleId", "createdAt"], "comments_article");
    await index("Comments", ["userId"], "comments_user");
    await index("Likes", ["articleId"], "likes_article");
    await index("Bookmarks", ["articleId"], "bookmarks_article");
    await index("Follows", ["followingId"], "follows_following");
    await index("ArticleTags", ["tagId"], "article_tags_tag");
  },

  async down(queryInterface) {
    for (const table of ["ArticleTags", "Tags", "Follows", "Bookmarks", "Likes", "Comments", "Articles", "Users"]) {
      await queryInterface.dropTable(table);
    }
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_Articles_visibility"');
  },
};
