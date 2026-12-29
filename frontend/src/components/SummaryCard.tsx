import { Link } from "react-router";

export function SummaryCard({
  label,
  value,
  to,
  tone = "default",
}: {
  label: string;
  value: string | number;
  to: string;
  tone?: "default" | "danger";
}) {
  return (
    <li>
      <Link
        to={to}
        className={`block rounded-lg border bg-white p-4 hover:border-gray-400 ${
          tone === "danger" ? "border-red-200" : ""
        }`}
      >
        <span className="block text-sm text-gray-600">{label}</span>
        <span className={`mt-1 block text-2xl font-semibold ${
          tone === "danger" ? "text-red-700" : "text-gray-900"
        }`}>
          {value}
        </span>
      </Link>
    </li>
  );
}
