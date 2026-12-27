module.exports = {
  async up(queryInterface, Sequelize) {
    const { INTEGER, STRING, DATE } = Sequelize;
    await queryInterface.sequelize.transaction(async (transaction) => {
      const add = (name, type) => queryInterface.addColumn("Users", name, type, { transaction });
      await queryInterface.changeColumn("Users", "password", { type: STRING, allowNull: true }, { transaction });
      await add("googleId", STRING);
      await add("emailVerifiedAt", DATE);
      await add("tokenVersion", { type: INTEGER, allowNull: false, defaultValue: 0 });
      await queryInterface.addIndex("Users", ["googleId"], { name: "users_google_unique", unique: true, transaction });

      await queryInterface.createTable("EmailCodes", {
        id: { type: INTEGER, autoIncrement: true, primaryKey: true },
        userId: { type: INTEGER, allowNull: false, references: { model: "Users", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE" },
        purpose: { type: STRING(20), allowNull: false },
        codeHash: { type: STRING(64), allowNull: false },
        attempts: { type: INTEGER, allowNull: false, defaultValue: 0 },
        expiresAt: { type: DATE, allowNull: false },
        createdAt: { type: DATE, allowNull: false },
        updatedAt: { type: DATE, allowNull: false },
      }, { transaction });
      await queryInterface.addIndex("EmailCodes", ["userId", "purpose"], { name: "email_codes_user", transaction });
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.dropTable("EmailCodes", { transaction });
      for (const name of ["googleId", "emailVerifiedAt", "tokenVersion"]) await queryInterface.removeColumn("Users", name, { transaction });
      // Google accounts have no password. "none" never matches one.
      await queryInterface.sequelize.query(`UPDATE "Users" SET "password" = 'none' WHERE "password" IS NULL`, { transaction });
      await queryInterface.changeColumn("Users", "password", { type: Sequelize.STRING, allowNull: false }, { transaction });
    });
  },
};
