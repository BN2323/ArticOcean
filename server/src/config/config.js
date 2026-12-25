require("dotenv").config({ quiet: true });

const JWT_SECRET = process.env.JWT_SECRET?.trim();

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
  JWT_SECRET,
  TRUST_PROXY: Number(process.env.TRUST_PROXY) || 0,
  CORS_ORIGINS: (process.env.CORS_ORIGINS || "").split(",").map((o) => o.trim()).filter(Boolean),
};
