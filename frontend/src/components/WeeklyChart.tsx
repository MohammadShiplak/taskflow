import { formatShortDate } from "../lib/dates";
import { Panel } from "./Panel";

interface WeeklyChartProps {
  weeks: { weekStart: string; count: number }[];
}

const MAX_BAR_PX = 128;

export function WeeklyChart({ weeks }: WeeklyChartProps) {
  const max = Math.max(1, ...weeks.map((week) => week.count));
  const total = weeks.reduce((sum, week) => sum + week.count, 0);
  const barHeight = (count: number) =>
    count === 0 ? 2 : Math.max(4, Math.round((count / max) * MAX_BAR_PX));

  return (
    <Panel title="Tasks completed per week">
      {total === 0 ? (
        <p className="text-sm text-gray-600">No tasks completed in this period.</p>
      ) : (
        <>
          <div aria-hidden="true" className="flex h-40 items-end gap-2">
            {weeks.map((week) => (
              <div key={week.weekStart} className="flex flex-1 flex-col items-center justify-end gap-1">
                <span className="text-xs text-gray-600">{week.count}</span>
                <div className="w-full rounded-t bg-blue-500" style={{ height: barHeight(week.count) }} />
              </div>
            ))}
          </div>
          <div aria-hidden="true" className="mt-1 flex gap-2">
            {weeks.map((week) => (
              <span key={week.weekStart} className="flex-1 text-center text-xs text-gray-500">
                {formatShortDate(week.weekStart)}
              </span>
            ))}
          </div>
          <table className="sr-only">
            <caption>Tasks completed per week</caption>
            <thead>
              <tr><th scope="col">Week starting</th><th scope="col">Completed</th></tr>
            </thead>
            <tbody>
              {weeks.map((week) => (
                <tr key={week.weekStart}>
                  <th scope="row">{formatShortDate(week.weekStart)}</th>
                  <td>{week.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </Panel>
  );
}
