import { PRIORITY_LABELS, STATUS_LABELS } from "../constants/task.constants";
import type { TaskPriority, TaskStatus } from "../types/api";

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

export const StatusBadge = ({ status }: { status: TaskStatus }) => (
  <span className={`${badge} ${STATUS_STYLES[status]}`}>
    {STATUS_LABELS[status]}
  </span>
);
export const PriorityBadge = ({ priority }: { priority: TaskPriority }) => (
  <span className={`${badge} ${PRIORITY_STYLES[priority]}`}>
    {PRIORITY_LABELS[priority]}
  </span>
);
