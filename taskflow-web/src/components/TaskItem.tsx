import { Link, useLocation } from "react-router";
import { formatDate } from "../lib/dates";
import type { Task } from "../types/api";
import { ProjectChip } from "./ProjectBadges";
import { PriorityBadge, StatusBadge } from "./TaskBadges";

export function TaskItem({
  task,
  showProject = true,
}: {
  task: Task;
  showProject?: boolean;
}) {
  const location = useLocation();
  const { dueDate } = task;
  const isOverdue =
    !!dueDate &&
    task.status !== "completed" &&
    new Date(dueDate).getTime() < Date.now();
  const subtasks = task.subtasks ?? [];
  const doneSubtasks = subtasks.filter((s) => s.isCompleted).length;

  return (
    <li className="rounded-lg border bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="font-medium">
          <Link
            to={`/tasks/${task._id}`}
            state={{ from: location.pathname + location.search }}
            className="hover:underline focus-visible:underline"
          >
            {task.title}
          </Link>
        </h2>
        <div className="flex gap-2">
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
        </div>
      </div>

      {task.description && (
        <p className="mt-1 line-clamp-2 text-sm text-gray-600">
          {task.description}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
        {dueDate && (
          <span className={isOverdue ? "font-medium text-red-600" : undefined}>
            {isOverdue ? "Overdue · " : "Due "}
            {formatDate(dueDate)}
          </span>
        )}
        {subtasks.length > 0 && (
          <span>
            {doneSubtasks}/{subtasks.length} subtasks
          </span>
        )}
        {showProject && task.project && <ProjectChip project={task.project} />}
        {task.tags.map((tag, i) => (
          <span
            key={`${tag}-${i}`}
            className="rounded bg-gray-100 px-1.5 py-0.5"
          >
            #{tag}
          </span>
        ))}
      </div>
    </li>
  );
}
