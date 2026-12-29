import { Panel } from "./Panel";

interface Item {
  label: string;
  count: number;
  barClass: string;
}

export function DistributionChart({
  title,
  items,
}: {
  title: string;
  items: Item[];
}) {
  const total = items.reduce((sum, item) => sum + item.count, 0);

  return (
    <Panel title={title}>
      {total === 0 ? (
        <p className="text-sm text-gray-600">No tasks yet.</p>
      ) : (
        <ul className="space-y-3">
          {items.map(({ label, count, barClass }) => (
            <li key={label}>
              <div className="flex justify-between text-sm">
                <span>{label}</span>
                <span>{count} ({Math.round((count / total) * 100)}%)</span>
              </div>
              <div aria-hidden="true" className="mt-1 h-2 overflow-hidden rounded-full bg-gray-100">
                <div className={`h-full ${barClass}`} style={{ width: `${(count / total) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
