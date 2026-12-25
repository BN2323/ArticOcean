const { test } = require("node:test");
const assert = require("node:assert/strict");
const { api, signUp } = require("./helpers");

test("registers, signs in and never returns the password", async () => {
  await signUp({ username: "sophea", email: "sophea@example.com" });
  const res = await api.post("/api/auth/login").send({ email: "sophea@example.com", password: "password123" });
  assert.equal(res.status, 200);
  assert.ok(res.body.token);
  assert.equal(res.body.user.username, "sophea");
  assert.ok(!JSON.stringify(res.body).includes("password"));
});

test("explains a username or email that is already used", async () => {
  const person = { username: "dara", email: "dara@example.com", password: "password123", name: "Dara" };
  await signUp(person);
  const sameName = await api.post("/api/auth/register").send({ ...person, email: "other@example.com" });
  assert.deepEqual([sameName.status, sameName.body.message], [409, "Username already taken"]);
  const sameEmail = await api.post("/api/auth/register").send({ ...person, username: "dara2" });
  assert.deepEqual([sameEmail.status, sameEmail.body.message], [409, "Email already used"]);
});

test("lists every invalid field", async () => {
  const res = await api.post("/api/auth/register").send({ username: "ab", email: "nope", password: "short", name: "" });
  assert.equal(res.status, 400);
  assert.deepEqual(res.body.errors.map((e) => e.field).sort(), ["email", "name", "password", "username"]);
});

test("refuses a missing or invalid token", async () => {
  assert.equal((await api.get("/api/user")).status, 401);
  assert.equal((await api.get("/api/user").set("Authorization", "Bearer wrong")).status, 401);
});

test("treats capital letters in emails and usernames as the same", async () => {
  await signUp({ username: "Bopha", email: "Bopha@Example.com" });
  assert.equal((await api.post("/api/auth/login").send({ email: "BOPHA@example.com", password: "password123" })).status, 200);
  const again = await api.post("/api/auth/register").send({ username: "bopha", email: "b@example.com", password: "password123", name: "B" });
  assert.deepEqual([again.status, again.body.message], [409, "Username already taken"]);
});
