const { test, before } = require("node:test");
const assert = require("node:assert/strict");
const { api, resetDatabase, signUp, publish } = require("./helpers");

let author, reader;
const titles = (res) => res.body.map((a) => a.title);

before(async () => {
  await resetDatabase();
  author = await signUp({ name: "Sreymom Chan" });
  reader = await signUp({ name: "Vichea" });
  await publish(author, { title: "អង្គរវត្ត at sunrise", content: "<p>Temple photos</p>", tags: ["Travel", "#Khmer  History", "travel"] });
  await publish(author, { title: "100% cotton", content: "<p>Krama weaving</p>", tags: ["craft"] });
  await publish(reader, { title: "Node tips", content: "<p>Streams</p>", tags: ["code", "travel"] });
  await publish(author, { title: "Secret temple", visibility: "private", tags: ["travel", "hidden"] });
});

test("searches titles, text and writers", async () => {
  const search = async (q) => titles(await api.get("/api/feed").query({ q }));
  assert.deepEqual(await search("SUNRISE"), ["អង្គរវត្ត at sunrise"]);
  assert.deepEqual(await search("អង្គរ"), ["អង្គរវត្ត at sunrise"]);
  assert.deepEqual(await search("temple"), ["អង្គរវត្ត at sunrise"]);
  assert.deepEqual(await search("sreymom"), ["100% cotton", "អង្គរវត្ត at sunrise"]);
  assert.deepEqual(await search("%"), ["100% cotton"]);
  assert.deepEqual(await search("' OR 1=1 --"), []);
});

test("cleans tags, filters by them and lists popular ones", async () => {
  const tagged = await api.get("/api/feed").query({ tag: "Travel" });
  assert.deepEqual(titles(tagged), ["Node tips", "អង្គរវត្ត at sunrise"]);
  assert.deepEqual(tagged.body[1].tags, ["khmer history", "travel"]);
  assert.deepEqual(titles(await api.get("/api/feed").query({ tag: "travel", q: "node" })), ["Node tips"]);
  assert.deepEqual((await api.get("/api/feed").query({ tag: "x' OR '1'='1" })).body, []);

  const popular = await api.get("/api/tags");
  assert.deepEqual(popular.body[0], { name: "travel", articles: 2 });
  assert.ok(!popular.body.some((t) => t.name === "hidden"));
});

test("changes and removes tags, and limits how many", async () => {
  const { id } = await publish(author, { title: "Tagged", tags: ["one", "two"] });
  const save = (body) => api.put(`/api/article/${id}`).set(author.auth).send(body);
  assert.deepEqual((await save({ title: "Renamed" })).body.tags, ["one", "two"]);
  assert.deepEqual((await save({ tags: ["two", "three"] })).body.tags, ["three", "two"]);
  assert.equal((await save({ tags: ["a", "b", "c", "d", "e", "f"] })).status, 400);
  assert.deepEqual((await save({ tags: [] })).body.tags, []);
  await api.delete(`/api/article/${id}`).set(author.auth);
});

test("keeps a draft private until it is published", async () => {
  const draft = await api.post("/api/article/drafts").set(author.auth).send({ title: "Idea", tags: ["plans"] });
  assert.deepEqual([draft.status, draft.body.publishedAt ?? null, draft.body.tags], [201, null, ["plans"]]);
  const path = `/api/article/${draft.body.id}`;

  assert.equal((await api.get(path).set(reader.auth)).status, 404);
  assert.ok(!titles(await api.get("/api/feed")).includes("Idea"));
  assert.ok(!titles(await api.get(`/api/user/${author.id}/articles`).set(author.auth)).includes("Idea"));
  assert.deepEqual(titles(await api.get("/api/article/drafts").set(author.auth)), ["Idea"]);
  assert.deepEqual((await api.get("/api/article/drafts").set(reader.auth)).body, []);

  const publishDraft = (user) => api.post(`${path}/publish`).set(user.auth);
  assert.equal((await publishDraft(reader)).status, 404);
  assert.equal((await publishDraft(author)).body.message, "Content is required");
  assert.equal((await api.put(path).set(author.auth).send({ content: "<p>Ready</p>" })).status, 200);
  assert.ok((await publishDraft(author)).body.publishedAt);
  assert.equal((await publishDraft(author)).body.message, "Already published");

  assert.equal(titles(await api.get("/api/feed"))[0], "Idea");
  assert.equal((await api.put(path).set(author.auth).send({ content: "" })).status, 400);
});

test("infinite scrolling never repeats or skips articles", async () => {
  await resetDatabase();
  author = await signUp();
  for (let i = 1; i <= 7; i++) await publish(author, { title: `${i}` });

  const first = await api.get("/api/feed?limit=3");
  assert.deepEqual(titles(first), ["7", "6", "5"]);
  await publish(author, { title: "New" });

  const seen = titles(first);
  let cursor = first.headers["x-next-cursor"];
  while (cursor) {
    const next = await api.get("/api/feed").query({ limit: 3, cursor });
    seen.push(...titles(next));
    cursor = next.headers["x-next-cursor"];
  }
  assert.deepEqual(seen, ["7", "6", "5", "4", "3", "2", "1"]);

  assert.equal((await api.get("/api/feed?cursor=nonsense")).status, 400);
  assert.equal((await api.get("/api/feed").query({ cursor: first.headers["x-next-cursor"], sort: "trending" })).status, 400);
});
