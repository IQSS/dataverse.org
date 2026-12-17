import assert from "node:assert/strict";
import test from "node:test";
import worker from "../dist/server/index.js";
import { staticRequest } from "../scripts/static-request.mjs";

test("link previews use the page title on the homepage, community calls and archive routes", async () => {
  for (const [path, title] of [
    ["/", "Dataverse Project — Open Research, Connected"],
    ["/community-calls", "Community Calls — Dataverse Project"],
    ["/community", "Community — Dataverse Project"],
    ["/contribute", "Contribute — Dataverse Project"],
  ]) {
    const response = await worker.fetch(staticRequest(path), {
      ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) },
    }, { waitUntil() {}, passThroughOnException() {} });
    assert.equal(response.status, 200, path);
    const head = (await response.text()).split("</head>")[0];
    assert.deepEqual([...head.matchAll(/<meta property="og:title" content="([^"]*)"/g)].map(match => match[1]), [title], path);
    assert.deepEqual([...head.matchAll(/<meta name="twitter:title" content="([^"]*)"/g)].map(match => match[1]), [title], path);
  }
});
