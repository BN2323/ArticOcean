process.env.TRUST_PROXY = "1";
const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const { OAuth2Client } = require("google-auth-library");
const { api, signUp } = require("./helpers");

let emails = [];
global.fetch = async (url, { body }) => {
  assert.equal(url, "https://api.resend.com/emails");
  emails.push(JSON.parse(body));
  return { ok: true };
};

// Each test gets its own address, so the limits don't mix.
let visitor = 0;
beforeEach(() => {
  emails = [];
  visitor++;
});
const post = (url) => api.post(url).set("X-Forwarded-For", `203.0.113.${visitor}`);

const nextEmail = async () => {
  for (let i = 0; i < 100 && !emails.length; i++) await new Promise((r) => setTimeout(r, 20));
  return emails.shift();
};
const readCode = (email) => email.text.match(/\d{6}/)[0];
const forgot = (email) => post("/api/auth/forgot-password").send({ email });
const reset = (email, code, password = "new-password") => post("/api/auth/reset-password").send({ email, code, password });
const login = (email, password) => post("/api/auth/login").send({ email, password });

test("resets a password with an emailed code and signs out old logins", async () => {
  const user = await signUp();
  assert.equal((await forgot(user.email)).status, 200);
  const email = await nextEmail();
  assert.deepEqual(email.to, [user.email]);
  const code = readCode(email);

  assert.equal((await reset(user.email, code, "short")).status, 400);
  assert.equal((await reset(user.email, code)).status, 200);
  assert.equal((await reset(user.email, code)).status, 400);
  assert.match((await nextEmail()).subject, /was changed/);

  assert.equal((await api.get("/api/user").set(user.auth)).status, 401);
  assert.equal((await login(user.email, "password123")).status, 400);
  const again = await login(user.email, "new-password");
  assert.deepEqual([again.status, again.body.user.isEmailVerified], [200, true]);
});

test("gives the same answer for an unknown email, and sends nothing twice within a minute", async () => {
  const user = await signUp();
  const known = await forgot(user.email);
  const unknown = await forgot("nobody@example.com");
  assert.deepEqual([unknown.status, unknown.body], [known.status, known.body]);
  await nextEmail();
  await forgot(user.email);
  await new Promise((r) => setTimeout(r, 200));
  assert.equal(emails.length, 0);
});

test("a code stops working after 5 wrong tries, even when they are sent together", async () => {
  const user = await signUp();
  await forgot(user.email);
  const code = readCode(await nextEmail());
  const wrong = code === "000000" ? "111111" : "000000";
  const tries = await Promise.all(Array.from({ length: 5 }, () => reset(user.email, wrong)));
  assert.ok(tries.every((r) => r.status === 400));
  assert.equal((await reset(user.email, code)).status, 400);
});

test("confirms an email, and a code for one purpose doesn't work for another", async () => {
  const user = await signUp();
  assert.equal((await api.get("/api/user").set(user.auth)).body.isEmailVerified, false);
  const send = () => post("/api/auth/verify-email/send").set(user.auth);
  assert.equal((await send()).status, 200);
  const code = readCode(await nextEmail());
  assert.equal((await send()).status, 429);
  assert.equal((await reset(user.email, code)).status, 400);
  assert.equal((await post("/api/auth/verify-email").set(user.auth).send({ code })).status, 200);
  assert.equal((await api.get("/api/user").set(user.auth)).body.isEmailVerified, true);
  assert.equal((await send()).status, 400);
});

test("signs in with Google", async (t) => {
  let person;
  t.mock.method(OAuth2Client.prototype, "verifyIdToken", async ({ audience }) => {
    assert.equal(audience, "test-client");
    if (!person) throw new Error("bad token");
    return { getPayload: () => person };
  });
  const google = () => post("/api/auth/google").send({ credential: "token" });
  assert.equal((await google()).status, 401);

  person = { sub: "1", email: "Maly.Chan@gmail.com", email_verified: true, name: "Maly Chan" };
  const first = await google();
  assert.deepEqual([first.status, first.body.user.username, first.body.user.isEmailVerified], [201, "malychan", true]);
  const second = await google();
  assert.deepEqual([second.status, second.body.user.id], [200, first.body.user.id]);
  assert.equal((await login("maly.chan@gmail.com", "anything")).status, 400);
  const profile = await api.put("/api/user").set("Authorization", `Bearer ${first.body.token}`).send({ bio: "Hi" });
  assert.deepEqual([profile.status, profile.body.user.googleId, profile.body.user.tokenVersion], [200, undefined, undefined]);

  person = { ...person, sub: "2", email: "malychan@gmail.com" };
  assert.match((await google()).body.user.username, /^malychan\d{6}$/);
});

test("Google takes over an unconfirmed account only when Google owns the address", async (t) => {
  let person;
  t.mock.method(OAuth2Client.prototype, "verifyIdToken", async () => ({ getPayload: () => person }));
  const google = () => post("/api/auth/google").send({ credential: "token" });

  const early = await signUp({ email: "target@gmail.com" });
  person = { sub: "10", email: "target@gmail.com", email_verified: true, name: "Owner" };
  assert.equal((await google()).body.user.id, early.id);
  assert.equal((await api.get("/api/user").set(early.auth)).status, 401);
  assert.equal((await login("target@gmail.com", "password123")).status, 400);

  await signUp({ email: "person@company.com" });
  person = { sub: "11", email: "person@company.com", email_verified: true, name: "Other" };
  assert.equal((await google()).status, 409);
});

test("limits how often one visitor can ask for codes", async () => {
  for (let i = 0; i < 10; i++) assert.equal((await forgot("nobody@example.com")).status, 200);
  assert.equal((await forgot("nobody@example.com")).status, 429);
});
