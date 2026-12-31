import { Link } from "react-router";

const symbols: Record<string, string> = {
  "Total tasks": "M4 6h16M4 12h16M4 18h10",
  Pending: "M12 8v5l3 2 M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18",
  "In progress": "M12 3a9 9 0 1 0 9 9 M12 3v9h9",
  Completed: "m5 12 4 4L19 6",
  Overdue: "M12 8v5 M12 17h.01 M10 4 2 19h20L14 4a2 2 0 0 0-4 0Z",
  Completion: "M4 19V5 M4 19h16 M8 15l4-5 3 3 5-8",
  "Total projects": "M3 7h7l2 3h9v9H3Z",
  "Active projects": "M3 7h7l2 3h9v9H3Z M8 14h8",
  "Completed projects": "M3 7h7l2 3h9v9H3Z m5 7 3 3 5-5",
};

export function SummaryCard({ label, value, to, tone = "default" }: {
  label: string;
  value: string | number;
  to: string;
  tone?: "default" | "danger";
}) {
  return <li className="tf-metric">
    <Link to={to} className={`tf-metric-link ${tone === "danger" ? "tf-metric-danger" : ""}`}>
      <span className="tf-metric-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={symbols[label] ?? symbols["Total tasks"]} /></svg>
      </span>
      <span className="tf-metric-label">{label}</span>
      <span className="tf-metric-value">{value}</span>
    </Link>
  </li>;
}
