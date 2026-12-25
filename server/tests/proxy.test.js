process.env.TRUST_PROXY = "1";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { api, signUp } = require("./helpers");

test("behind a proxy, one visitor's failed tries do not block others", async () => {
  const user = await signUp();
  const login = (ip, password) =>
    api.post("/api/auth/login").set("X-Forwarded-For", ip).send({ email: user.email, password });

  for (let i = 0; i < 10; i++) await login("203.0.113.1", "wrong-password");
  assert.equal((await login("203.0.113.1", "password123")).status, 429);
  assert.equal((await login("198.51.100.9, 203.0.113.1", "password123")).status, 429);
  assert.equal((await login("203.0.113.2", "password123")).status, 200);
});
