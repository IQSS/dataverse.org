import { useEffect, useState } from "react";
import snapshot from "../data/installations.json";

export const registryUrl = "https://iqss.github.io/dataverse-installations/data/data.json";

type Entry = { name: string; hostname: string; lat: number; lng: number; country: string; continent?: string; launch_year?: string; description?: string };

// Each dot sits in the same frame as the land paths in installation-map.json:
// 1000 × 440, longitude -180° to 180°, latitude 85°N to 60°S.
const withPlace = (entries: Entry[]) => entries.map((entry) => ({
  ...entry,
  url: `https://${entry.hostname.replace(/\/+$/, "")}/`,
  point: [+((entry.lng + 180) / 360 * 1000).toFixed(2), +((85 - entry.lat) * 440 / 145).toFixed(2)],
}));

export type Installation = ReturnType<typeof withPlace>[number];
export const snapshotInstallations = withPlace(snapshot.installations);

let latest: Promise<Installation[]> | undefined;

// The registry changes whenever someone adds an installation, so the page reads it in the browser.
// The snapshot built with the site renders first and stays if the request fails.
export function useInstallations() {
  const [installations, setInstallations] = useState(snapshotInstallations);
  useEffect(() => {
    latest ??= fetch(registryUrl).then((response) => response.json()).then((data) => withPlace(data.installations));
    let mounted = true;
    latest.then((list) => { if (mounted && list.length) setInstallations(list); }, () => {});
    return () => { mounted = false; };
  }, []);
  return installations;
}
