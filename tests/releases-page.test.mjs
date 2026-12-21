import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import worker from "../dist/server/index.js";

async function render(path) {
  const response = await worker.fetch(new Request(`http://localhost${path}`, { headers: { accept: "text/html" } }), {
    ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) },
  }, { waitUntil() {}, passThroughOnException() {} });
  assert.equal(response.status, 200);
  return response.text();
}

test("release timeline preserves all 82 source entries and exposes every release note", async () => {
  const releases = JSON.parse(await readFile(new URL("../data/releases.json", import.meta.url), "utf8"));
  assert.equal(releases.length, 82);
  assert.equal(new Set(releases.map(r => r.tag)).size, 82);
  assert.deepEqual(releases[0], {date: "2026-12-21", tag: "v6.13.1"});
  assert.deepEqual(releases.at(-1), {date: "2015-05-20", tag: "4.0"});
  const page = await render("/software/releases");
  const expectedCounts = [6,8,9,8,11,7,7,6,4,4,5,7];
  for (let year = 2015; year <= 2026; year++) {
    assert.equal(releases.filter(r => r.date.startsWith(String(year))).length, expectedCounts[year-2015]);
  }
  for (const release of releases) {
    assert.equal((page.match(new RegExp(`href="https://github.com/IQSS/dataverse/releases/tag/${release.tag.replaceAll(".", "\\.")}"`, "g")) || []).length, 2);
    assert.ok(page.includes(`dateTime="${release.date}"`) || page.includes(`datetime="${release.date}"`));
  }
  assert.ok(page.includes("Dataverse Users Community"));
  assert.ok(page.includes("Git-tag history"));
  assert.ok(page.includes("plans to release quarterly"));
  assert.ok(page.includes('href="/software/roadmap"'));
});

test("homepage and shared navigation reach the new releases page", async () => {
  for (const path of ["/", "/software", "/software/roadmap", "/numbers"]) {
    const page = await render(path);
    assert.ok(page.includes('href="/software/releases"'));
    assert.ok(page.includes('midcentury'));
    assert.ok(page.includes('src="/dataverse-motion.js"'));
  }
});

test("bare URLs in blog post text are links, with trailing punctuation left outside", async () => {
  for (const tag of ["v6.13.1", "v6.13", "v6.12.1", "v6.12", "v6.11"]) {
    const slug = tag.slice(1).replaceAll(".", "");
    const month = {"v6.13.1": "2026/12", "v6.13": "2026/12", "v6.12.1": "2026/10", "v6.12": "2026/09", "v6.11": "2026/07"}[tag];
    const page = await render(`/news/${month}/dataverse-software-${slug}-release`);
    const url = `https://github.com/IQSS/dataverse/releases/tag/${tag}`;
    assert.ok(page.includes(`<a href="${url}">${url}</a>`), tag);
  }
  const blog = await render("/blog/latest-dataverse-update-adds-support-schemaorg");
  assert.ok(!/<a href="[^"]*[.,;:)]">/.test(blog));
});

test("a URL the import shortened with an ellipsis links to its full address", async () => {
  const page = await render("/blog/fighting-spam-dataverse-installations");
  assert.ok(page.includes('href="https://www.4kcc.com/blog/2019/04/15/fighting-spam/?doing_wp_cron=1666975394.1482779979705810546875">https://www.4kcc.com/blog/2019/04/15/fighting-spam/?doing_wp_cron=16669…</a>'));
});
