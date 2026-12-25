process.env.NODE_ENV = "test";

const request = require("supertest");
const app = require("../src/app");
const { sequelize } = require("../src/models");

const api = request(app);
let users = 0;

const resetDatabase = () => sequelize.sync({ force: true });

const signUp = async (details = {}) => {
  const n = ++users;
  const res = await api
    .post("/api/auth/register")
    .send({ username: `user${n}`, email: `user${n}@example.com`, password: "password123", name: `User ${n}`, ...details });
  if (res.status !== 201) throw new Error(`Sign up failed: ${JSON.stringify(res.body)}`);
  const auth = { Authorization: `Bearer ${res.body.token}` };
  return { ...res.body.user, auth };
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
