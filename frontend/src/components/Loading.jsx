export default function Loading({ label = "Loading your space…" }) {
  return <div className="loading-state"><span className="spinner-border spinner-border-sm" role="status" /><span>{label}</span></div>;
}
