import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import worker from "../src/index.js";
import { facets, listSkills, resource, search, skill } from "../src/catalog.js";
import data from "../build/catalog.json" with { type: "json" };

const assets = {
  async fetch(url) {
    assert.match(url, /^https:\/\/assets\.local\/[rs]\d+\.json$/);
    return new Response(await readFile(new URL("../build/assets" + new URL(url).pathname, import.meta.url)));
  },
};
const request = (path, options) => worker.fetch(new Request("https://mcp.devsnips.site" + path, options), { ASSETS: assets });
async function rpc(method, params = {}, extraHeaders = {}) {
  return request("/mcp", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream", ...extraHeaders },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
}
async function result(response) {
  assert.equal(response.status, 200);
  const text = await response.text();
  return JSON.parse(text.startsWith("event:") ? text.split("data: ")[1].split("\n")[0] : text).result;
}

test("stateless HTTP lists read-only tools and can call one", async () => {
  const init = await result(await rpc("initialize", {
    protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: "test", version: "1" },
  }));
  assert.equal(init.serverInfo.name, "devsnips");
  const { tools } = await result(await rpc("tools/list"));
  assert.deepEqual(tools.map(t => t.name).sort(), ["extract_design_system", "get_resource", "get_resource_file",
    "get_skill", "list_facets", "list_skills", "plan_page", "review_ui", "search_resources"]);
  assert.ok(tools.every(t => t.annotations.readOnlyHint));
  const call = await result(await rpc("tools/call", {
    name: "search_resources", arguments: { query: "accordion", limit: 1 },
  }));
  assert.equal(JSON.parse(call.content[0].text).items.length, 1);
});

test("HTTP boundaries protect the snapshot and reject foreign origins and oversized requests", async () => {
  assert.equal((await request("/r0.json")).status, 404);
  assert.equal((await request("/mcp")).status, 405);
  assert.equal((await rpc("tools/list", {}, { Origin: "https://example.org" })).status, 403);
  assert.equal((await rpc("tools/list", { value: "x".repeat(33000) })).status, 413);
  const health = await (await request("/health")).json();
  assert.equal(health.resources, data.stats.totalVariants);
});

test("all manifests, text files and skill guides match their indexed snapshot", async () => {
  assert.equal(data.items.length, data.stats.totalVariants);
  for (const [i, item] of data.items.entries()) {
    const pack = await (await assets.fetch("https://assets.local/r" + i + ".json")).json();
    assert.equal(pack.id, item.id);
    assert.deepEqual(Object.keys(pack.files), item.files.filter(f => !/\.(png|jpe?g|webp|woff2?)$/i.test(f)));
    for (const [name, content] of Object.entries(pack.files)) {
      const source = await readFile(new URL("../../../../library/" + item.id + "/" + name, import.meta.url), "utf8");
      assert.equal(content, source.replace(/\r\n?/g, "\n"));
    }
  }
  for (const info of listSkills({}).skills) {
    const guide = await skill({ name: info.name }, assets);
    assert.ok(guide.content.includes("name: " + info.name));
  }
});

for (const [tech, file] of [["React", "code.tsx"], ["Tailwind", "code.html"], ["Vanilla", "code.html"]]) {
  test(tech + " search to source", async () => {
    const args = { technology: tech, type: "section", query: "pricing", limit: 1 };
    const { items } = search(args);
    assert.equal(items.length, 1);
    assert.ok(items[0].id.startsWith(tech + "/Sections/"));
    assert.deepEqual(search(args).items, items);
    const id = items[0].id;
    const detail = await resource({ id: id.toLowerCase() }, assets);
    assert.ok(detail.files.includes(file));
    assert.equal(detail.install, "npx devsnips add " + id);
    const code = await resource({ id, file }, assets);
    assert.ok(code.content.length > 100);
    const small = await resource({ id, file, maxBytes: 30 }, assets);
    assert.ok(small.truncated && small.bytes <= 30 && code.content.startsWith(small.content));
    const rejected = await resource({ id, file, maxBytes: 30, truncate: false }, assets);
    assert.equal(rejected.error.code, "file_too_large");
  });
}

test("bad names are rejected before any asset read", async () => {
  const id = data.items[0].id;
  for (const file of ["../README.md", "%2e%2e/README.md", "https://example.org", "constructor", "__proto__"]) {
    assert.equal((await resource({ id, file })).error.code, "path_rejected");
  }
  assert.ok((await resource({ id: "../" })).error);
  assert.ok((await skill({ name: "constructor" })).error);
  assert.equal(search({ query: "constructor", technology: "__proto__" }).total_matches, 0);
});

test("facets and paged search respect filters", () => {
  const groups = facets({ technology: "Tailwind CSS", includeVariants: true });
  assert.ok(groups.families.every(f => f.tech === "Tailwind CSS" && f.variant_ids.length === f.variants_count));
  const args = { technology: "react", type: "component", limit: 2 };
  const all = search(args);
  assert.deepEqual(search({ ...args, limit: 1, offset: 1 }).items, all.items.slice(1));
  assert.ok(all.truncated);
  assert.ok(listSkills({ query: "overflow" }).skills.some(s => s.name === "fix-overflow"));
});
