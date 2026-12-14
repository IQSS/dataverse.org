import map from "../../data/installation-map.json";
import { InstallationDots } from "./LiveInstallations";

export default function InstallationMap({ hideDirectory = false }: { hideDirectory?: boolean }) {
  return <div className="ecosystem-map-panel">
    <div className="map-panel-heading"><h3>Installations Around the World</h3><a href="/explore#explore-list-heading">Full list of installations</a></div>
    <InstallationDots hideDirectory={hideDirectory} land={<g className="map-land" aria-hidden="true">{map.paths.map((path, index) => <path d={path} key={index}/>)}</g>} />
  </div>;
}
