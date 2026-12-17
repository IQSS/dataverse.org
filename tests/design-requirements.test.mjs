import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import worker from "../dist/server/index.js";

const read = file => readFile(new URL(`../${file}`, import.meta.url), "utf8");
function luminance(hex) {
  const [r, g, b] = hex.match(/../g).map(value => parseInt(value, 16) / 255)
    .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
  return .2126 * r + .7152 * g + .0722 * b;
}
function contrast(a, b) {
  const pair = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (pair[0] + .05) / (pair[1] + .05);
}

test("brand, control contrast and reduced-motion guardrails persist", async () => {
  const css = await read("app/feedback.css");
  const theme = await read("app/midcentury.css");
  const token = name => css.match(new RegExp(`--${name}: #([a-f0-9]{6});`))[1];
  assert.equal(token("dv-orange"), "c55b28");
  assert.equal(token("dv-border"), "dcc9bd");
  for (const background of ["ffffff", token("dv-orange-soft")]) {
    assert.ok(contrast(token("dv-orange-ink"), background) >= 4.5);
    assert.ok(contrast(token("dv-control-border"), background) >= 3);
  }
  assert.ok(theme.includes("--mcm-outline: 1px solid var(--dv-border)"));
  assert.ok(theme.includes("prefers-reduced-motion: reduce"));
  assert.ok(theme.includes("outline: 3px solid var(--dv-orange-ink)"));
  assert.ok(theme.includes("0 #dedede"));
  assert.ok(!/box-shadow:[^;]*#e2b49c/.test(theme));
  assert.ok(theme.includes(".verified-stats .stat-emphasis { border-radius: 0; margin: 0; transform: none; }"));
  assert.ok((await read("public/dataverse-motion.js")).includes("if (preference.matches"));
});

test("key templates preserve skip navigation and the accessibility policy link", async () => {
  for (const path of ["/", "/about", "/community", "/contribute", "/community-calls", "/numbers", "/software/roadmap", "/software/releases", "/blog"]) {
    const response = await worker.fetch(new Request(`http://localhost${path}`, { headers: { accept: "text/html" } }), {
      ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) },
    }, { waitUntil() {}, passThroughOnException() {} });
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert.ok(html.includes('href="#main-content">Skip to main content</a>'), path);
    assert.equal((html.match(/id="main-content"/g) || []).length, 1, path);
    assert.ok(html.includes('href="https://accessibility.huit.harvard.edu/digital-accessibility-policy"'), path);
  }
});

test("community calls render from hand-editable Markdown without losing the meeting archive", async () => {
  const render = async path => {
    const response = await worker.fetch(new Request(`http://localhost${path}`), { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } }, { waitUntil() {}, passThroughOnException() {} });
    assert.equal(response.status, 200, path);
    return response.text();
  };
  const community = await render("/community");
  for (const href of ["/community-calls", "https://dataverse.zulipchat.com/", "https://groups.google.com/g/dataverse-dev", "/community/dataverse-community-meeting-2026"]) assert.ok(community.includes(`href="${href}"`));
  assert.ok(!community.includes("<iframe"));
  assert.ok(community.includes('<a href="/community">Community</a><a href="/contribute">Contribute</a>'));
  assert.ok(!community.includes('id="contribute"'), "How to Contribute moved to its own page");
  const contribute = await render("/contribute");
  for (const href of ["/community#community-connections-heading", "https://community.alumni.harvard.edu/give/51724705", "https://www.iq.harvard.edu/people/ceilyn-boyd", "https://gking.harvard.edu/contact/"]) assert.ok(contribute.includes(`href="${href}"`), href);
  const markdown = await read("content/community-calls.md");
  const calls = await render("/community-calls");
  assert.ok(markdown.startsWith("# Community Calls"));
  assert.ok(calls.includes("<h1>Community Calls</h1>"));
  assert.ok(calls.includes("September 1, 2026 Notes"));
  assert.ok(calls.includes("March 1, 2016 Notes"));
  assert.equal((calls.match(/<li>/g) || []).length, markdown.split("\n").filter(line => line.startsWith("- ")).length);
  assert.ok(!calls.includes("/content/community-calls.md"));
  const home = await render("/");
  assert.ok(home.includes("https://guides.dataverse.org/en/latest/container/running/demo.html#quickstart"));
  for (const label of ["SHARE", "PRESERVE", "CITE", "DISCOVER"]) assert.match(home, new RegExp(`<a href="[^"]+">${label}</a>`));
  const explore = await render("/explore");
  assert.ok(explore.includes("<h3>Installations Around the World</h3>"));
  const { installations } = JSON.parse(await readFile(new URL("../data/installations.json", import.meta.url), "utf8"));
  assert.ok(explore.replaceAll("<!-- -->", "").includes(`All ${installations.length} Installations`));
  assert.ok(explore.includes(`<p class="installation-map-count">${installations.length} Installations Worldwide</p>`));
  assert.ok(!explore.includes("naturalearthdata.com"));
});

test("homepage map, ecosystem diagram and use-case thumbnails have text alternatives", async () => {
  const response = await worker.fetch(new Request("http://localhost/", { headers: { accept: "text/html" } }), {
    ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) },
  }, { waitUntil() {}, passThroughOnException() {} });
  const home = (await response.text()).replace(/<!-- -->/g, "");

  assert.match(home, /class="sr-only" id="installation-map-description">World map showing the locations of \d+ Dataverse installations in \d+ countries: \d+ in Europe/);
  assert.ok(home.includes('aria-describedby="installation-map-description"'));

  assert.ok(home.includes('aria-describedby="ecosystem-description"') && home.includes('id="ecosystem-description"'));
  assert.ok(home.includes('aria-label="Connected to the Dataverse Project"'));
  const nodes = home.match(/<a class="ecosystem-node [^>]*>/g);
  assert.equal(nodes.length, 8);
  for (const node of nodes) assert.match(node, /aria-label="[^"]+: go to the /);

  const banner = home.slice(home.indexOf('id="use-cases"'), home.indexOf("</section>", home.indexOf('id="use-cases"')));
  const images = banner.match(/<span class="use-case-image[^>]*><img [^>]*>/g);
  assert.ok(images.length >= 9);
  for (const image of images) assert.match(image, /alt="[^"]+"/);
});

test("About links to the old About menu's pages and its long links list scrolls", async () => {
  const response = await worker.fetch(new Request("http://localhost/about", { headers: { accept: "text/html" } }), {
    ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) },
  }, { waitUntil() {}, passThroughOnException() {} });
  const html = await response.text();
  for (const path of ["/presentations", "/publications", "/blog", "/numbers"]) {
    assert.ok(new RegExp(`<nav class="about-subnav"[^]*?href="${path}"[^]*?</nav>`).test(html), path);
  }
  const css = await read("app/archive.css");
  assert.match(css, /\.archive-resources \{[^}]*max-height:[^}]*overflow-y: auto/);
});

test("newsletter page renders from hand-editable Markdown and is linked from Community", async () => {
  const render = async path => {
    const response = await worker.fetch(new Request(`http://localhost${path}`), { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } }, { waitUntil() {}, passThroughOnException() {} });
    assert.equal(response.status, 200, path);
    return response.text();
  };
  const community = await render("/community");
  assert.ok(community.includes('href="/newsletter"'));
  const markdown = await read("content/newsletter.md");
  const page = await render("/newsletter");
  assert.ok(markdown.includes("# Newsletter"));
  assert.ok(page.includes("<h1>Newsletter</h1>"));
  assert.ok(page.includes('href="#main-content">Skip to main content</a>'));
  assert.ok(page.includes('href="/community">Back to Community</a>'));
  assert.ok(!page.includes("Story headline"));
  // Every "{#anchor}" in the Markdown becomes the heading's id and is hidden from the visible text.
  const anchors = [...markdown.matchAll(/^#{2,3} .*\{#([a-z0-9-]+)\}\s*$/gm)].map(match => match[1]);
  for (const anchor of anchors) assert.ok(page.includes(`id="${anchor}"`), anchor);
  assert.ok(!page.includes("{#"));
  // Stories inside a group are level-3 headings with their anchor; the group itself is level 2.
  for (const [tag, anchor] of [["h2", "community-tools"], ["h3", "certify"], ["h3", "readme-generator"], ["h3", "quality-check-tools"], ["h2", "community-voices"], ["h2", "new-integrations"], ["h2", "local-contexts"], ["h2", "team-arrivals-departures"], ["h3", "ash-manda"], ["h3", "vera-clemens"], ["h3", "jeremy-yuenger"], ["h3", "durand-kraffmiller-farewell"], ["h3", "agile-monkeys-farewell"], ["h3", "nfdi-portals"], ["h3", "eddi-2026"], ["h3", "a-new-beginning"], ["h2", "featured-installations"], ["h3", "rijksmuseum"], ["h3", "ukraine-national-repository"], ["h2", "working-groups"], ["h3", "internationalization-wg"], ["h3", "local-contexts-working-group"]]) assert.match(page, new RegExp(`<${tag} id="${anchor}"`), anchor);
  // Ash Manda's photo renders with descriptive alt text.
  assert.match(page, /<img[^>]*src="\/newsletter\/ash-manda\.jpg"[^>]*alt="Headshot of Ash Manda, smiling, wearing dark-framed glasses"|<img[^>]*alt="Ash Manda smiling and giving a thumbs up"[^>]*src="\/newsletter\/ash-manda\.jpg"/);
  assert.match(page, /<img[^>]*src="\/newsletter\/ukraine-repository-team\.jpg"[^>]*alt="[^"]+"|<img[^>]*alt="[^"]+"[^>]*src="\/newsletter\/ukraine-repository-team\.jpg"/);
  // The "In this issue" list links to anchors that exist.
  for (const match of markdown.matchAll(/\]\(#([a-z0-9-]+)\)/g)) assert.ok(anchors.includes(match[1]), match[1]);
});

test("unknown addresses get the Page Not Found title", async () => {
  const response = await worker.fetch(new Request("http://localhost/no-such-page", { headers: { accept: "text/html" } }), {
    ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) },
  }, { waitUntil() {}, passThroughOnException() {} });
  const html = await response.text();
  assert.match(html, /<title>Page Not Found \| The Dataverse Project<\/title>/);
  assert.ok(!html.includes("<title>Dataverse Project — Dataverse Project</title>"));
});
