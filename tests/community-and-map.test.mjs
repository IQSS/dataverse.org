import assert from "node:assert/strict";
import test from "node:test";
import worker from "../dist/server/index.js";

async function render(path) {
  const response = await worker.fetch(new Request(`http://localhost${path}`, { headers: { accept: "text/html" } }), {
    ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) },
  }, { waitUntil() {}, passThroughOnException() {} });
  assert.equal(response.status, 200, path);
  return (await response.text()).replace(/<!-- -->/g, "");
}

test("each recent Community Meeting page links to its Zulip topic (#95)", async () => {
  for (const year of [2024, 2025, 2026, 2027]) {
    const page = await render(`/community/dataverse-community-meeting-${year}`);
    assert.match(page, new RegExp(`href="https://dataverse\\.zulipchat\\.com/#narrow/channel/375707-community/topic/\\.23Dataverse${year}/with/\\d+"`), String(year));
    assert.ok(page.includes(`Chat about it on Zulip: #Dataverse${year}`), String(year));
  }
  assert.ok(!(await render("/community/dataverse-community-meeting-2023")).includes("Chat about it on Zulip"));
});

test("the Community page has the GDCC card in Philipp's words (#100)", async () => {
  const page = await render("/community");
  assert.ok(page.includes("<h3>Global Dataverse Community Consortium</h3>"));
  assert.ok(page.includes("provides a collaborative venue for institutions to leverage economies of scale in support of Dataverse repositories around the world."));
  assert.ok(page.includes('<a href="https://www.gdcc.io/">Visit the GDCC website'));
});

test("the installation map has labelled zoom buttons, zoom out disabled at full view (#103)", async () => {
  const page = await render("/explore");
  assert.ok(page.includes('<div class="map-zoom" role="group" aria-label="Map zoom">'));
  assert.match(page, /<button type="button" aria-label="Zoom in">\+<\/button>/);
  assert.match(page, /<button type="button" disabled="" aria-label="Zoom out">−<\/button>/);
  assert.ok(page.includes('viewBox="0 0 1000 440"'));
});
