const { test, before } = require("node:test");
const assert = require("node:assert/strict");
const { api, resetDatabase } = require("./helpers");

before(resetDatabase);

test("blocks sign in after 10 failed tries", async () => {
  const attempt = () => api.post("/api/auth/login").send({ email: "a@example.com", password: "wrong" });
  for (let i = 0; i < 10; i++) assert.equal((await attempt()).status, 400);
  assert.equal((await attempt()).status, 429);
});
