const { test } = require("node:test");
const assert = require("node:assert/strict");
const { api, signUp, publish } = require("./helpers");

const share = (id, agent = "TelegramBot (like TwitterBot)") => api.get(`/share/article/${id}`).set("User-Agent", agent);

test("shows a safe preview and sends people to the website", async () => {
  const writer = await signUp();
  const { id } = await publish(writer, { title: `"><script>alert(1)</script>`, content: "<p>Fish & 'chips'</p>", visibility: "unlisted" });
  const robot = await share(id);
  assert.equal(robot.status, 200);
  assert.match(robot.headers["content-type"], /html/);
  assert.ok(robot.text.includes(`content="https://website.example/article/${id}"`));
  assert.ok(robot.text.includes("Fish &amp; &#39;chips&#39;"));
  assert.ok(robot.text.includes("https://website.example/logo.png"));
  assert.ok(!robot.text.includes("<script") && !robot.text.includes("refresh"));
  assert.ok((await share(id, "Mozilla/5.0")).text.includes(`url=https://website.example/article/${id}`));
});

test("has no preview for drafts and private articles", async () => {
  const writer = await signUp();
  const { id } = await publish(writer, { visibility: "private" });
  const draft = await api.post("/api/article/drafts").set(writer.auth).send({ title: "Draft" });
  assert.deepEqual([(await share(id)).status, (await share(draft.body.id)).status, (await share("abc")).status], [404, 404, 400]);
});
