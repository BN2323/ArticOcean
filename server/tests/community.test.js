const { test, before } = require("node:test");
const assert = require("node:assert/strict");
const { api, signUp, publish } = require("./helpers");

let writer, reader, other, article, User;
const comment = (user, content, parentId, id = article.id) => api.post(`/api/${id}/comment`).set(user.auth).send({ content, parentId });
const comments = async (user) => (await api.get(`/api/${article.id}/comment`).set(user.auth)).body.map((c) => c.content);
const notes = async (user) => (await api.get("/api/notifications").set(user.auth)).body;
const unread = async (user) => (await api.get("/api/notifications/unread-count").set(user.auth)).body.count;
const kinds = (list) => list.map((n) => n.type);

before(async () => {
  [writer, reader, other] = [await signUp(), await signUp(), await signUp()];
  article = await publish(writer, { title: "Counting seagrass" });
  ({ User } = require("../src/models"));
});

test("notifies once for a like and a follow, and never about yourself", async () => {
  for (let i = 0; i < 2; i++) {
    await api.post(`/api/${article.id}/like`).set(reader.auth);
    await api.delete(`/api/${article.id}/like`).set(reader.auth);
    await api.post(`/api/follow/${writer.id}/follow`).set(reader.auth);
    await api.delete(`/api/follow/${writer.id}/unfollow`).set(reader.auth);
  }
  await api.post(`/api/${article.id}/like`).set(writer.auth);

  const list = await notes(writer);
  assert.deepEqual(kinds(list), ["follow", "like"]);
  assert.deepEqual([list[0].article, list[1].article, list[1].actor.id], [null, { id: article.id, title: "Counting seagrass" }, reader.id]);
  assert.equal(await unread(writer), 2);
  assert.equal((await api.put("/api/notifications/read").set(writer.auth)).status, 200);
  assert.equal(await unread(writer), 0);
});

test("replies stay one level deep and notify the right people", async () => {
  const top = (await comment(reader, "Top")).body;
  assert.equal(top.parentId, null);
  const reply = (await comment(other, "Reply", top.id)).body;
  assert.equal(reply.parentId, top.id);
  const nested = (await comment(writer, "Nested", reply.id)).body;
  assert.equal(nested.parentId, top.id);
  assert.deepEqual([kinds(await notes(reader)), kinds(await notes(other))], [["reply"], ["reply"]]);
  assert.deepEqual(kinds(await notes(writer)).slice(0, 2), ["comment", "comment"]);

  const elsewhere = await publish(writer);
  assert.equal((await comment(reader, "Wrong place", top.id, elsewhere.id)).status, 400);

  await api.put(`/api/article/${article.id}`).set(writer.auth).send({ visibility: "private" });
  assert.deepEqual([await notes(other), await unread(other), kinds(await notes(writer)).length], [[], 0, 4]);
  await api.put(`/api/article/${article.id}`).set(writer.auth).send({ visibility: "public" });

  await api.delete(`/api/comment/${top.id}`).set(reader.auth);
  assert.deepEqual([await comments(reader), await notes(other)], [[], []]);
});

test("blocking hides a person and stops them from following or commenting", async () => {
  const theirs = await publish(other, { title: "From other" });
  const spam = (await comment(other, "Spam")).body;
  await comment(reader, "Answer to spam", spam.id);
  await api.post(`/api/follow/${writer.id}/follow`).set(other.auth);
  await api.post(`/api/${theirs.id}/bookmark`).set(writer.auth);
  const titles = async (user, url) => (await api.get(url).set(user.auth)).body.map((a) => a.title);
  assert.ok((await titles(writer, "/api/feed")).includes("From other"));

  assert.equal((await api.post(`/api/user/${other.id}/block`).set(writer.auth)).status, 200);
  assert.equal((await api.post(`/api/user/${other.id}/block`).set(writer.auth)).status, 200);
  assert.equal((await api.post(`/api/user/${writer.id}/block`).set(writer.auth)).status, 400);
  assert.deepEqual((await api.get("/api/user/blocked").set(writer.auth)).body.map((u) => u.id), [other.id]);

  assert.ok(!(await titles(writer, "/api/feed")).includes("From other"));
  assert.ok(!(await titles(writer, "/api/feed?sort=trending&q=other")).includes("From other"));
  assert.deepEqual(await titles(writer, "/api/feed/bookmarked"), []);
  assert.ok((await titles(reader, "/api/feed")).includes("From other"));
  assert.deepEqual([await comments(writer), await comments(reader)], [[], ["Spam", "Answer to spam"]]);
  assert.equal((await api.get(`/api/article/${article.id}`).set(writer.auth)).body.comments.length, 0);
  assert.ok((await notes(writer)).every((n) => n.actor.id !== other.id));

  assert.equal((await comment(other, "Again")).status, 403);
  assert.equal((await api.post(`/api/follow/${writer.id}/follow`).set(other.auth)).status, 403);
  const profile = (await api.get(`/api/user/${other.id}`).set(writer.auth)).body;
  assert.deepEqual([profile.isBlocked, profile.following], [true, 0]);

  await api.delete(`/api/user/${other.id}/block`).set(writer.auth);
  assert.deepEqual(await comments(writer), ["Spam", "Answer to spam"]);
});

test("reports go to admins, who can remove or dismiss them", async () => {
  const bad = await publish(other, { title: "Bad" });
  const hidden = await publish(other, { visibility: "private" });
  const report = (user, body) => api.post("/api/report").set(user.auth).send({ type: "article", reason: "spam", ...body });
  assert.equal((await report(reader, { id: bad.id })).status, 201);
  assert.equal((await report(reader, { id: bad.id })).status, 201);
  assert.equal((await report(writer, { id: bad.id })).status, 201);
  assert.equal((await report(reader, { id: other.id, type: "user" })).status, 201);
  assert.equal((await report(other, { id: bad.id })).status, 400);
  assert.equal((await report(reader, { id: hidden.id })).status, 404);
  assert.equal((await report(reader, { id: bad.id, reason: "boring" })).status, 400);

  const list = () => api.get("/api/report").set(writer.auth);
  assert.equal((await list()).status, 403);
  await api.put("/api/user").set(writer.auth).send({ isAdmin: true });
  assert.equal((await list()).status, 403);
  await User.update({ isAdmin: true }, { where: { id: writer.id } });

  const open = (await list()).body;
  assert.deepEqual(open.map((r) => r.type), ["article", "article", "user"]);
  assert.equal(open[0].target.title, "Bad");
  const close = (id, action) => api.put(`/api/report/${id}`).set(writer.auth).send({ action });
  assert.equal((await close(open[2].id, "remove")).status, 400);
  assert.equal((await close(open[2].id, "dismiss")).status, 200);
  assert.equal((await close(open[0].id, "remove")).status, 200);
  assert.equal((await api.get(`/api/article/${bad.id}`)).status, 404);
  assert.deepEqual((await list()).body, []);
});
