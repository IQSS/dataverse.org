import { formatMetric as number } from "../../data/headline-metrics";

export default function Bar({ label, value, max, muted = false }: { label: string; value: number; max: number; muted?: boolean }) {
  return <div className={`evidence-bar${muted ? " evidence-bar-muted" : ""}`}>
    <div><span>{label}</span><b>{number(value)}</b></div>
    <div className="evidence-bar-track" aria-hidden="true"><span style={{ width: `${value / max * 100}%` }} /></div>
  </div>;
}
