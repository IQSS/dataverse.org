"use client";

import type { ReactNode } from "react";
import counts from "../../data/installation-metrics.json";
import { registryUrl, useInstallations, type Installation } from "../installations";
import Bar from "./EvidenceBar";
import MapTooltip from "./MapTooltip";

// Everything here reads the community registry in the browser (see app/installations.ts),
// so a newly listed installation appears without a rebuild.

const metrics = counts.installations as Record<string, { datasets?: number; files?: number; downloads?: number }>;
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const full = new Intl.NumberFormat("en-US");

// Datasets, files and downloads as the installation's own metrics API last reported them (refreshed daily).
function stats(url: string) {
  const u = new URL(url);
  const m = metrics[(u.host + u.pathname).replace(/\/+$/, "")] ?? metrics[u.host];
  if (!m) return "";
  const n = (v: number) => (v >= 100000 ? compact.format(v) : full.format(v));
  return [m.datasets != null && `${n(m.datasets)} datasets`, m.files != null && `${n(m.files)} files`, m.downloads != null && `${n(m.downloads)} downloads`].filter(Boolean).join(" · ");
}

// First sentence, or the first 200 characters, so the hover card stays short.
function blurb(text = "") {
  const first = text.match(/^.{20,200}?[.!?](\s|$)/)?.[0].trim();
  return first ?? (text.length > 200 ? `${text.slice(0, 197).trimEnd()}…` : text);
}

const since = (item: Installation) => (item.launch_year ? ` · since ${item.launch_year}` : "");

// Text alternative for the map: where the dots are, from the same data that draws them.
function mapSummary(installations: Installation[]) {
  const byContinent = new Map<string, number>();
  for (const { continent } of installations) if (continent) byContinent.set(continent, (byContinent.get(continent) ?? 0) + 1);
  const regions = [...byContinent].sort((a, b) => b[1] - a[1]).map(([continent, n]) => `${n} in ${continent}`).join(", ");
  const countries = new Set(installations.map((item) => item.country)).size;
  return `World map showing the locations of ${installations.length} Dataverse installations in ${countries} countries: ${regions}. Each location is a dot that links to its repository and opens in a new tab. Where dots overlap, use Tab to reach each repository.`;
}

export function InstallationDots({ land, hideDirectory }: { land: ReactNode; hideDirectory: boolean }) {
  const installations = useInstallations();
  return <>
    <p className="sr-only" id="installation-map-description">{mapSummary(installations)}</p>
    <div className="installation-map-container">
      <p className="installation-map-count">{`${installations.length} Installations Worldwide`}</p>
      <svg className="installation-map" viewBox="0 0 1000 440" role="group" aria-labelledby="installation-map-title" aria-describedby="installation-map-description">
        <title id="installation-map-title">Dataverse installations around the world</title>
        {land}
        <g className="map-locations">{installations.map((item) => <a className="map-repository-link" key={item.url} href={item.url} target="_blank" rel="noopener noreferrer" data-name={item.name} data-meta={`${item.country}${since(item)}`} data-desc={blurb(item.description)} data-stats={stats(item.url)} aria-label={`${item.name} — ${item.country}${item.launch_year ? `, since ${item.launch_year}` : ""} (opens in a new tab)`}>
          <circle className="map-location-halo" cx={item.point[0]} cy={item.point[1]} r="7" aria-hidden="true"/>
          <circle className="map-location-dot" cx={item.point[0]} cy={item.point[1]} r="4"/>
        </a>)}</g>
      </svg>
      <MapTooltip />
    </div>
    {!hideDirectory && <details className="map-directory" id="installation-directory">
      <summary>Browse all {installations.length} repositories (in alphabetical order)</summary>
      <ul>{[...installations].sort((a, b) => a.name.localeCompare(b.name)).map((item) => <li key={item.url}><a href={item.url}>{item.name}</a> — {item.country}</li>)}</ul>
    </details>}
  </>;
}

export function InstallationCount() {
  return <>{useInstallations().length}</>;
}

const continents = ["North America", "South America", "Europe", "Africa", "Asia", "Australia"];

export function InstallationList() {
  const installations = useInstallations();
  const groups = continents.map((continent) => ({ continent, items: installations.filter((item) => item.continent === continent) }));
  groups.push({ continent: "Elsewhere", items: installations.filter((item) => !continents.includes(item.continent ?? "")) });
  return <>
    <div className="audience-banner-heading"><div><h2 id="explore-list-heading">All {installations.length} Installations</h2><p>Grouped by continent, each with its own purpose in its own words. Every link goes to the repository itself.</p></div></div>
    {groups.filter((group) => group.items.length).map((group) => <div key={group.continent} className="explore-group">
      <h3>{group.continent} <span>{group.items.length}</span></h3>
      <ul className="institution-grid explore-grid">{group.items.map((item) => <li key={item.url}><a href={item.url}><span>{item.country}{since(item)}</span><strong>{item.name}</strong>{item.description && <span className="explore-description">{item.description}</span>}</a></li>)}</ul>
    </div>)}
  </>;
}

export function InstallationCountries({ intro }: { intro: ReactNode }) {
  const installations = useInstallations();
  const tally = new Map<string, number>();
  for (const { country } of installations) tally.set(country, (tally.get(country) ?? 0) + 1);
  const ranked = [...tally].sort((a, b) => b[1] - a[1]);
  const leading = ranked.slice(0, 6);
  const remaining = ranked.slice(6).reduce((sum, [, count]) => sum + count, 0);
  const max = Math.max(remaining, ...leading.map(([, count]) => count));
  return <>
    <div>{intro}<p>This site&apos;s map reads the community registry each time a page loads; it currently lists {installations.length} installation entries.</p><div className="evidence-sources"><a href="https://github.com/IQSS/dataverse-installations">Community Registry</a><a href={registryUrl}>Registry Data</a></div></div>
    <figure className="number-figure"><h3>Where Installations Are Based</h3>{leading.map(([country, count]) => <Bar key={country} label={country === "USA" ? "United States" : country} value={count} max={max} />)}<Bar label="Other countries and territories" value={remaining} max={max} muted /><figcaption>Entries grouped by the registry’s country or territory field. Every entry in the registry contributes once; the bars sum to {installations.length}.</figcaption></figure>
  </>;
}
