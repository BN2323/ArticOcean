const app = require("./app");
const config = require("./config/config");
const { sequelize } = require("./models");

const start = async () => {
  try {
    await sequelize.authenticate();
  } catch (error) {
    console.error("Could not connect to the database. Check the DB_ settings in server/.env:", error.original?.code ?? error.name);
    process.exit(1);
  }

  const columns = await sequelize.getQueryInterface().describeTable("Articles").catch(() => ({}));
  if (!columns.publishedAt) {
    console.error("The database is not up to date. Run this first: npm run migrate");
    process.exit(1);
  }

  app.listen(config.PORT, () => console.log(`Server running on http://localhost:${config.PORT}`));
};

start();
