// Refresh the build-time snapshot of the community registry (data/installations.json).
// The pages read the live registry in the browser; this snapshot is what renders first,
// what visitors without JavaScript see, and what the site search indexes.
import { writeFile } from "node:fs/promises";

const url = "https://iqss.github.io/dataverse-installations/data/data.json";
const fields = ["name", "hostname", "lat", "lng", "country", "continent", "launch_year", "description"];

const response = await fetch(url);
if (!response.ok) throw new Error(`${url} returned ${response.status}`);
const { installations } = await response.json();
const snapshot = {
  source: `${url}, fetched ${new Date().toISOString().slice(0, 10)}`,
  installations: installations.map((item) => Object.fromEntries(fields.filter((key) => item[key] != null).map((key) => [key, item[key]]))),
};
await writeFile(new URL("../data/installations.json", import.meta.url), `${JSON.stringify(snapshot, null, 1)}\n`);
console.log(`${snapshot.installations.length} installations`);
