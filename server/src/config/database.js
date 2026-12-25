require("dotenv").config({ quiet: true });

const settings = {
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 5432,
  dialect: "postgres",
  logging: false,
};

module.exports = { development: settings, test: settings, production: settings };
