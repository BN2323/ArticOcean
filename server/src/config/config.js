require("dotenv").config({ quiet: true });

const isTest = process.env.NODE_ENV === "test";
const JWT_SECRET = isTest ? "test-only-secret" : process.env.JWT_SECRET?.trim();

// Published in this repository, so never safe to use.
const PUBLIC_SECRETS = ["replace-with-a-long-random-string", "mysecretkey"];

if (!JWT_SECRET || PUBLIC_SECRETS.includes(JWT_SECRET)) {
  console.error(
    "JWT_SECRET is missing or still a public default. Set it to a long random string in server/.env (see server/.env.example), then start the server again."
  );
  process.exit(1);
}

module.exports = {
  PORT: process.env.PORT || 4000,
  DB: {
    DB_NAME: process.env.DB_NAME,
    DB_USER: process.env.DB_USER,
    DB_PASS: process.env.DB_PASS,
    DB_HOST: process.env.DB_HOST,
    DB_DIALECT: isTest ? "sqlite" : "mysql",
  },
  JWT_SECRET,
  CORS_ORIGINS: (process.env.CORS_ORIGINS || "").split(",").map((o) => o.trim()).filter(Boolean),
};
