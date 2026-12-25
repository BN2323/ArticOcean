const app = require("./app");
const config = require("./config/config");
const { sequelize } = require("./models");
const { checkVisibilityColumn } = require("./utils/articleVisibility");

const start = async () => {
  try {
    await sequelize.authenticate();
  } catch (error) {
    console.error("Could not connect to the database. Check the DB_ settings in server/.env:", error.original?.code ?? error.name);
    process.exit(1);
  }

  try {
    await checkVisibilityColumn();
  } catch {
    console.error("The database has no tables yet. Run this first: npm run migrate");
    process.exit(1);
  }

  app.listen(config.PORT, () => console.log(`Server running on http://localhost:${config.PORT}`));
};

start();
