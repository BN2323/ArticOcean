const { before, after } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const net = require("node:net");
const { PGlite } = require("@electric-sql/pglite");
const { PGLiteSocketServer } = require("@electric-sql/pglite-socket");
const request = require("supertest");

const MIGRATIONS = path.join(__dirname, "../migrations");
let database, server, sequelize, http;
let users = 0;

const freePort = () =>
  new Promise((resolve) => {
    const probe = net.createServer().listen(0, "127.0.0.1", () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });

const start = async () => {
  const port = await freePort();
  Object.assign(process.env, {
    NODE_ENV: "test",
    JWT_SECRET: "test-only-secret",
    DB_HOST: "127.0.0.1",
    DB_PORT: String(port),
    DB_NAME: "postgres",
    DB_USER: "postgres",
    DB_PASS: "postgres",
    DB_SSL: "",
    RESEND_API_KEY: "test-key",
    MAIL_FROM: "ArticOcean <test@example.com>",
    GOOGLE_CLIENT_ID: "test-client",
    WEBSITE_URL: "https://website.example",
    TRUST_PROXY: process.env.TRUST_PROXY ?? "",
  });
  database = await PGlite.create();
  server = new PGLiteSocketServer({ db: database, host: "127.0.0.1", port, maxConnections: 10 });
  await server.start();
  ({ sequelize } = require("../src/models"));
  http = request(require("../src/app"));
  await createTables();
};

const createTables = async () => {
  await sequelize.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
  for (const file of fs.readdirSync(MIGRATIONS).sort()) {
    await require(path.join(MIGRATIONS, file)).up(sequelize.getQueryInterface(), sequelize.constructor);
  }
};

const ready = start();
before(() => ready);

after(async () => {
  await sequelize.close();
  await server.stop();
  await database.close();
});

const resetDatabase = async () => {
  await ready;
  await createTables();
};

const api = Object.fromEntries(["get", "post", "put", "delete"].map((method) => [method, (url) => http[method](url)]));

const signUp = async (details = {}) => {
  await ready;
  const n = ++users;
  const res = await api
    .post("/api/auth/register")
    .send({ username: `user${n}`, email: `user${n}@example.com`, password: "password123", name: `User ${n}`, ...details });
  if (res.status !== 201) throw new Error(`Sign up failed: ${JSON.stringify(res.body)}`);
  return { ...res.body.user, auth: { Authorization: `Bearer ${res.body.token}` } };
};

const publish = async (user, details = {}) => {
  const res = await api.post("/api/article").set(user.auth).send({ title: "Title", content: "<p>Hello</p>", ...details });
  if (res.status !== 201) throw new Error(`Publish failed: ${JSON.stringify(res.body)}`);
  return res.body;
};

const countQueries = async (work) => {
  let queries = 0;
  sequelize.options.logging = () => queries++;
  try {
    await work();
  } finally {
    sequelize.options.logging = false;
  }
  return queries;
};

module.exports = { api, resetDatabase, signUp, publish, countQueries };
