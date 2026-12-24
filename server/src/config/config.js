require("dotenv").config();

const JWT_SECRET = process.env.JWT_SECRET?.trim();

// These are public (the .env.example placeholder and the old built-in default), so they count as missing.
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
    DB_DIALECT: "mysql",
  },
  JWT_SECRET,
};
