import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import worker from "../dist/server/index.js";

const render = async (path) => (await worker.fetch(new Request(`http://localhost${path}`), { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } }, { waitUntil() {}, passThroughOnException() {} })).text();
const deadline = Date.parse("2026-12-23T23:59:59-08:00");

test("the DCM2027 call for papers card shows until 11:59 PM PST on December 23 (#120)", async () => {
  const source = await readFile(new URL("../app/call-for-papers.ts", import.meta.url), "utf8");
  assert.ok(source.includes('Date.parse("2026-12-23T23:59:59-08:00")'));
  for (const path of ["/", "/community", "/software"]) {
    const html = await render(path);
    if (Date.now() >= deadline) { assert.ok(!html.includes("cfp-popup"), path); continue; }
    // Rendered hidden; the browser reveals it unless it was closed or the deadline has passed.
    assert.ok(/<aside class="cfp-popup" aria-labelledby="cfp-title" hidden="">/.test(html), path);
    assert.ok(html.includes('href="https://forms.cloud.microsoft/e/3KbQNsxn0d&amp;language=en">Submit a proposal</a>'), path);
    assert.ok(html.includes('href="https://dcm2027.org/call-for-papers">Read the call'), path);
    assert.ok(html.includes('aria-label="Close the call for papers announcement"'), path);
  }
});
