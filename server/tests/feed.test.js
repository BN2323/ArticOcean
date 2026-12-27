const { test, before } = require("node:test");
const assert = require("node:assert/strict");
const { api, signUp, publish, countQueries } = require("./helpers");

let author, reader;
const articles = [];
const titles = (res) => res.body.map((a) => a.title);

before(async () => {
  author = await signUp();
  reader = await signUp();
  for (let i = 1; i <= 25; i++) articles.push(await publish(author, { title: `Article ${i}` }));
  await publish(author, { title: "Hidden", visibility: "private" });
  await publish(author, { title: "By link only", visibility: "unlisted" });
});

test("sends the feed in pages, newest first, to anyone", async () => {
  const first = await api.get("/api/feed?limit=10");
  assert.equal(first.status, 200);
  assert.equal(first.headers["x-total-count"], "25");
  assert.equal(first.headers["x-total-pages"], "3");
  assert.equal(titles(first)[0], "Article 25");
  assert.equal(first.body[0].content, undefined);

  const last = await api.get("/api/feed?limit=10&page=3");
  assert.deepEqual(titles(last), ["Article 5", "Article 4", "Article 3", "Article 2", "Article 1"]);
  assert.equal((await api.get("/api/feed?limit=1000")).status, 400);
});

test("uses the same number of queries for 2 articles or 25", async () => {
  const load = (limit) => countQueries(() => api.get(`/api/feed?limit=${limit}`).set(reader.auth));
  const small = await load(2);
  const large = await load(25);
  assert.equal(large, small);
  assert.ok(large <= 10, `used ${large} queries`);
});

test("likes and bookmarks show up in totals, trending and saved lists", async () => {
  const [one, two] = articles;
  assert.equal((await api.post(`/api/${one.id}/like`).set(reader.auth)).status, 200);
  assert.equal((await api.post(`/api/${one.id}/like`).set(reader.auth)).status, 400);
  await api.post(`/api/${one.id}/like`).set(author.auth);
  await api.post(`/api/${two.id}/like`).set(reader.auth);
  await api.post(`/api/${two.id}/bookmark`).set(reader.auth);

  const trending = await api.get("/api/feed?sort=trending&limit=2").set(reader.auth);
  assert.deepEqual(titles(trending), ["Article 1", "Article 2"]);
  assert.deepEqual([trending.body[0].totalLikes, trending.body[0].isLiked, trending.body[1].isBookmarked], [2, true, true]);

  assert.deepEqual(titles(await api.get("/api/feed/liked").set(reader.auth)), ["Article 2", "Article 1"]);
  assert.deepEqual(titles(await api.get("/api/feed/bookmarked").set(reader.auth)), ["Article 2"]);

  assert.equal((await api.delete(`/api/${two.id}/like`).set(reader.auth)).status, 200);
  assert.deepEqual(titles(await api.get("/api/feed/liked").set(reader.auth)), ["Article 1"]);
});

test("following fills the following feed", async () => {
  assert.deepEqual((await api.get("/api/feed/following").set(reader.auth)).body, []);
  assert.equal((await api.post(`/api/follow/${author.id}/follow`).set(reader.auth)).status, 200);
  assert.equal((await api.post(`/api/follow/${reader.id}/follow`).set(reader.auth)).status, 400);
  assert.equal((await api.get("/api/feed/following").set(reader.auth)).headers["x-total-count"], "25");
});

test("articles say whether you follow the author", async () => {
  const follows = async (user) => {
    const ask = (url) => (user ? api.get(url).set(user.auth) : api.get(url));
    const [feed, article] = await Promise.all([ask("/api/feed?limit=1"), ask(`/api/article/${articles[0].id}`)]);
    return [feed.body[0].author.isFollowed, article.body.author.isFollowed];
  };
  assert.deepEqual(await follows(reader), [true, true]);
  assert.deepEqual(await follows(author), [false, false]);
  assert.deepEqual(await follows(null), [false, false]);

  const saved = await api.get("/api/feed/liked").set(reader.auth);
  assert.equal(saved.body[0].author.isFollowed, true);
});

test("a profile shows totals and hides private articles from others", async () => {
  const seen = await api.get(`/api/user/${author.id}`).set(reader.auth);
  assert.deepEqual(
    [seen.body.totalArticles, seen.body.totalLikes, seen.body.followers, seen.body.isFollowed, seen.body.articles.length],
    [25, 2, 1, true, 20]
  );
  assert.equal(seen.body.email, undefined);
  assert.equal((await api.get("/api/user").set(author.auth)).body.totalArticles, 27);
  assert.equal((await api.get(`/api/user/${author.id}/articles?page=2`)).body.length, 5);

  await api.delete(`/api/follow/${author.id}/unfollow`).set(reader.auth);
  assert.equal((await api.get(`/api/user/${author.id}`).set(reader.auth)).body.isFollowed, false);
});

test("updates a profile", async () => {
  const save = (body) => api.put("/api/user").set(reader.auth).send(body);
  const res = await save({ website: "https://example.com/me", bio: null, password: "hacked-password", id: 999 });
  assert.equal(res.status, 200);
  assert.deepEqual([res.body.user.website, res.body.user.id, res.body.user.password], ["example.com/me", reader.id, undefined]);
  assert.equal((await save({ username: author.username })).status, 409);
  assert.equal((await api.post("/api/auth/login").send({ email: reader.email, password: "password123" })).status, 200);
});
