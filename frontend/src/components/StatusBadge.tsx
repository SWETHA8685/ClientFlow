export default function StatusBadge({ status }: { status: string }) {
  const cls = status.toLowerCase().replace(/ /g, "-");
  return <span className={`status-badge ${cls}`}>{status}</span>;
}
