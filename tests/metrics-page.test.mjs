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

const metricsSource = await readFile(new URL("../data/headline-metrics.ts", import.meta.url), "utf8");
const metrics = Object.fromEntries([...metricsSource.matchAll(/^\s*(\w+): ("?)([^",\n]+)\2,?$/gm)].map(([, key, quote, value]) => [key, quote ? value : Number(value)]));
const number = (value) => value.toLocaleString("en-US");

test("headline links reach rendered, sourced explanations", async () => {
  const home = await render("/");
  const page = await render("/numbers");
  // The data-DOI citation count and the Harvard-only dataset count are explained on the numbers page but, by decision, not shown on the homepage.
  for (const id of ["installations", "scholarly-citations", "network-datasets"]) {
    assert.match(home, new RegExp(`href="/numbers#${id}"`));
  }
  for (const id of ["installations", "scholarly-citations", "network-datasets", "dataset-citations", "harvard-datasets"]) {
    assert.match(page, new RegExp(`id="${id}"`));
  }
  assert.doesNotMatch(home, /href="\/numbers#(dataset-citations|harvard-datasets)"/);
  for (const count of [metrics.installations, number(metrics.networkScholarlyCitations), number(metrics.networkDatasets)]) {
    assert.ok(home.includes(count), count);
    assert.ok(page.includes(count), count);
  }
  assert.ok(page.includes(number(metrics.harvardDatasets)));
  assert.ok(!home.includes(`${number(metrics.harvardDatasets)}</strong>`));
  assert.ok(page.includes(number(metrics.datasetCitations)));
  assert.ok(!home.includes(`${number(metrics.datasetCitations)}</strong>`));
  assert.ok(!page.includes("4,950,890"));
  assert.ok(!page.includes("1,118,838"));
  assert.ok(!page.includes("lower when counted by publication"));
  assert.ok(page.includes("From Shared Data to Scholarly Reach"));
  assert.ok(page.includes(number(metrics.networkDatasetsWithScholarlyCitations)));
  // Since 2026-12-21 the citation headline covers the whole network; Harvard Dataverse's part is on the numbers page and /explore.
  assert.ok(page.includes(number(metrics.harvardScholarlyCitations)));
  assert.ok((await render("/explore")).includes(number(metrics.harvardScholarlyCitations)));
  assert.ok(!home.includes("connected to Harvard Dataverse datasets"));
  assert.ok(page.includes(number(metrics.citationStudyDatasets - metrics.datasetsWithDatasetCitations)));
  assert.ok(page.includes("citing papers are not deduplicated"));
  assert.ok(page.includes("123 responding installations"));
  assert.ok(page.includes("support.datacite.org/docs/consuming-citations-and-references"));
  assert.ok(page.includes("guides.dataverse.org/en/latest/api/metrics.html"));
  assert.ok(!home.includes("reported by all installations"));
  assert.ok(!page.includes("docs.google.com/spreadsheets"));
  assert.ok(!page.includes("knowledge graph"));
});

const { installations } = JSON.parse(await readFile(new URL("../data/installations.json", import.meta.url), "utf8"));

test("installation figure counts each registry entry once", async () => {
  const page = (await render("/numbers")).replace(/<!-- -->/g, "");
  const counts = {};
  for (const installation of installations) counts[installation.country] = (counts[installation.country] || 0) + 1;
  const values = Object.values(counts).sort((a, b) => b - a);
  const bars = [...page.matchAll(/<div class="evidence-bar[^"]*"><div><span>[^<]+<\/span><b>([\d,]+)<\/b>/g)].map(match => Number(match[1].replace(/,/g, "")));
  assert.deepEqual(bars.slice(0, 7), [...values.slice(0, 6), values.slice(6).reduce((sum, n) => sum + n, 0)]);
  assert.ok(page.includes(`the bars sum to ${installations.length}`));
});

test("every installation dot links to its own repository at its registry coordinates", async () => {
  const home = await render("/explore");
  const links = [...home.matchAll(/<a\b[^>]*class="map-repository-link[^"]*"[^>]*>\s*<circle[^>]*>/g)].map(match => match[0]);
  assert.equal(links.length, installations.length);
  for (const installation of installations) {
    const link = links.find(html => html.includes(`href="https://${installation.hostname.replace(/\/+$/, "")}/"`));
    assert.ok(link, installation.hostname);
    assert.ok(link.includes(`cx="${+((installation.lng + 180) / 360 * 1000).toFixed(2)}"`));
    assert.ok(link.includes(`cy="${+((85 - installation.lat) * 440 / 145).toFixed(2)}"`));
    assert.ok(link.includes('target="_blank"'));
    assert.ok(link.includes('rel="noopener noreferrer"'));
    assert.ok(link.includes('aria-label="'));
  }
  // #93: Harvard Dataverse is drawn last (on top), larger, and labelled.
  assert.ok(links.at(-1).includes('class="map-repository-link map-founding" href="https://dataverse.harvard.edu/"'));
  assert.equal((home.match(/class="map-repository-link map-founding"/g) || []).length, 1);
  assert.ok(home.includes('aria-hidden="true">Harvard Dataverse</text>'));
  assert.ok(!home.includes('class="installation-map-link"'));
  assert.ok(home.includes('role="group" aria-labelledby="installation-map-title"'));
});

test("homepage thanks all eight partners with locally hosted logos", async () => {
  const home = await render("/");
  assert.ok(home.includes("Thanks to the Generous Support From"));
  for (const name of ["Google", "firebrand.ai", "NSF", "NIH", "GREI", "GDCC", "Bertarelli Foundation", "Harvard FAS"]) {
    assert.ok(home.includes(`alt="${name}"`));
  }
  for (const file of ["google.png", "firebrand-cream.svg", "nsf.png", "nih.png", "grei.png", "gdcc.png", "bertarelli.png", "fas.png"]) {
    assert.ok(home.includes(`/partners/${file}`));
    const asset = await readFile(new URL(`../dist/client/partners/${file}`, import.meta.url));
    assert.ok(asset.length > 100);
  }
  assert.ok(home.indexOf('id="partners"') < home.indexOf("<footer"));
});
