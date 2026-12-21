import { statusStyle, statusLabel } from "@/data/admin";

export default function StatusBadge({ status }) {
  return <span className={`rounded-full px-2.5 py-1 text-xs ${statusStyle[status] ?? "bg-sand"}`}>{statusLabel[status] ?? status}</span>;
}
