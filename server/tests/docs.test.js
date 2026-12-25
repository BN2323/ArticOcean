const { test, before } = require("node:test");
const assert = require("node:assert/strict");
const openapi = require("../src/docs/openapi");
const { api, resetDatabase } = require("./helpers");

before(resetDatabase);

test("shows the API page", async () => {
  assert.equal((await api.get("/api/docs/")).status, 200);
  assert.equal((await api.get("/api/docs.json")).body.info.title, "ArticOcean API");
});

test("every documented route exists", async () => {
  for (const [path, methods] of Object.entries(openapi.paths)) {
    for (const method of Object.keys(methods).filter((m) => m !== "parameters")) {
      const res = await api[method](`/api${path.replace(/\{\w+\}/g, "1")}`);
      assert.notEqual(res.body.message, "Route not found", `${method} ${path}`);
    }
  }
});

test("every reference in the docs points to something", () => {
  for (const [, name] of JSON.stringify(openapi).matchAll(/#\/components\/schemas\/(\w+)/g)) {
    assert.ok(openapi.components.schemas[name], name);
  }
});
