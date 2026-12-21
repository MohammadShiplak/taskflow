import { PRIORITY_LABELS, STATUS_LABELS } from "../constants/task.constants";
import type { Task, TaskPriority, TaskStatus } from "../types/api";

const STATUS_STYLES: Record<TaskStatus, string> = {
  todo: "bg-gray-100 text-gray-700",
  in_progress: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
};
const PRIORITY_STYLES: Record<TaskPriority, string> = {
  low: "bg-slate-100 text-slate-700",
  medium: "bg-yellow-100 text-yellow-800",
  high: "bg-orange-100 text-orange-800",
  urgent: "bg-red-100 text-red-800",
};
const badge = "rounded-full px-2 py-0.5 text-xs font-medium";

export function TaskItem({ task }: { task: Task }) {
  const due = task.dueDate ? new Date(task.dueDate) : null;
  const isOverdue =
    due !== null && task.status !== "completed" && due.getTime() < Date.now();
  const subtasks = task.subtasks ?? [];
  const tags = task.tags ?? [];
  const doneSubtasks = subtasks.filter((s) => s.isCompleted).length;

  return (
    <li className="rounded-lg border bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="font-medium">{task.title}</h2>
        <div className="flex gap-2">
          <span className={`${badge} ${STATUS_STYLES[task.status]}`}>
            {STATUS_LABELS[task.status]}
          </span>
          <span className={`${badge} ${PRIORITY_STYLES[task.priority]}`}>
            {PRIORITY_LABELS[task.priority]}
          </span>
        </div>
      </div>

      {task.description && (
        <p className="mt-1 line-clamp-2 text-sm text-gray-600">
          {task.description}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
        {due && (
          <span className={isOverdue ? "font-medium text-red-600" : undefined}>
            {isOverdue ? "Overdue · " : "Due "}
            {due.toLocaleDateString()}
          </span>
        )}
        {subtasks.length > 0 && (
          <span>
            {doneSubtasks}/{subtasks.length} subtasks
          </span>
        )}
        {tags.map((tag, i) => (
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
