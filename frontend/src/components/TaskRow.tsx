import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import type { TaskSummary } from "../types/api";

export function TaskRow({
  task,
  children,
}: {
  task: TaskSummary;
  children?: ReactNode;
}) {
  const location = useLocation();
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 py-2">
      <Link
        to={`/tasks/${task._id}`}
        state={{ from: location.pathname + location.search }}
        className="font-medium hover:underline"
      >
        {task.title}
      </Link>
      <div className="flex flex-wrap items-center gap-2 text-xs text-gray-600">{children}</div>
    </li>
  );
}
