const { test, before } = require("node:test");
const assert = require("node:assert/strict");
const { api, signUp, publish } = require("./helpers");

let author, reader;
before(async () => {
  author = await signUp({ bio: "I write" });
  reader = await signUp();
});

test("anyone can read a public article", async () => {
  const { id } = await publish(author, { title: "Angkor" });
  for (const token of [undefined, "Bearer null"]) {
    const req = api.get(`/api/article/${id}`);
    const res = await (token ? req.set("Authorization", token) : req);
    assert.equal(res.status, 200);
    assert.equal(res.body.title, "Angkor");
    assert.equal(res.body.author.bio, "I write");
    assert.equal(res.body.isLiked, false);
  }
});

test("only the author can open a private article", async () => {
  const { id } = await publish(author, { visibility: "Private" });
  assert.equal((await api.get(`/api/article/${id}`)).status, 404);
  assert.equal((await api.get(`/api/article/${id}`).set(reader.auth)).status, 404);
  assert.equal((await api.get(`/api/article/${id}`).set(author.auth)).status, 200);
  assert.equal((await api.post(`/api/${id}/like`).set(reader.auth)).status, 404);
});

test("removes unsafe code and keeps formatting", async () => {
  const { content, excerpt } = await publish(author, {
    content: '<h1 class="ql-align-center">Hi &amp; bye</h1><img src="https://example.com/a.png" onerror="alert(1)"><script>alert(1)</script><a href="javascript:alert(1)">x</a>',
  });
  assert.match(content, /<h1 class="ql-align-center">/);
  assert.match(content, /<img src="https:\/\/example.com\/a.png"/);
  assert.doesNotMatch(content, /script|onerror/);
  assert.equal(excerpt, "Hi & bye x");
});

test("refuses empty articles and unknown visibility", async () => {
  const send = (body) => api.post("/api/article").set(author.auth).send(body);
  assert.equal((await send({ title: "Empty", content: "<p><br></p>" })).status, 400);
  assert.equal((await send({ title: " ", content: "<p>Text</p>" })).status, 400);
  assert.equal((await send({ title: "A", content: "<p>Text</p>", visibility: "secret" })).status, 400);
});

test("only the author can change or delete an article", async () => {
  const { id, title } = await publish(author, { visibility: "unlisted" });
  assert.equal((await api.put(`/api/article/${id}`).set(reader.auth).send({ title: "Mine" })).status, 403);
  assert.equal((await api.delete(`/api/article/${id}`).set(reader.auth)).status, 403);

  const changed = await api.put(`/api/article/${id}`).set(author.auth).send({ content: "<p>New text</p>" });
  assert.equal(changed.status, 200);
  assert.deepEqual([changed.body.title, changed.body.excerpt, changed.body.visibility], [title, "New text", "unlisted"]);

  assert.equal((await api.delete(`/api/article/${id}`).set(author.auth)).status, 200);
  assert.equal((await api.get(`/api/article/${id}`).set(author.auth)).status, 404);
});

test("adds, orders and deletes comments", async () => {
  const { id } = await publish(author);
  const first = await api.post(`/api/${id}/comment`).set(reader.auth).send({ content: "First" });
  assert.equal(first.status, 201);
  assert.equal(first.body.commenter.name, reader.name);
  await api.post(`/api/${id}/comment`).set(author.auth).send({ content: "Second" });
  assert.equal((await api.post(`/api/${id}/comment`).set(author.auth).send({ content: "  " })).status, 400);

  const article = await api.get(`/api/article/${id}`);
  assert.deepEqual(article.body.comments.map((c) => c.content), ["First", "Second"]);

  const remove = (user) => api.delete(`/api/comment/${first.body.id}`).set(user.auth);
  assert.equal((await remove(author)).status, 403);
  assert.equal((await remove(reader)).status, 200);
  assert.equal((await api.get(`/api/${id}/comment`)).headers["x-total-count"], "1");
});

test("answers bad requests clearly", async () => {
  assert.equal((await api.get("/api/article/abc")).status, 400);
  assert.equal((await api.get("/api/article/99999")).status, 404);
  assert.equal((await api.get("/api/article/99999999999")).status, 400);
  assert.equal((await api.get("/api/nothing/here")).body.message, "Route not found");
  const broken = await api.post("/api/auth/login").set("Content-Type", "application/json").send("{bad");
  assert.deepEqual([broken.status, broken.body.message], [400, "Invalid request"]);
});
