import { useState } from "react";
import { Link, useLocation } from "react-router";
import { getErrorMessage } from "../api/client";
import { deleteTask } from "../api/tasks.api";
import { useToast } from "../hooks/useToast";
import { formatDate } from "../lib/dates";
import type { Task } from "../types/api";
import { ConfirmDialog } from "./ConfirmDialog";
import { ProjectChip } from "./ProjectBadges";
import { PriorityBadge, StatusBadge } from "./TaskBadges";

export function TaskItem({
  task,
  showProject = true,
  onDeleted,
}: {
  task: Task;
  showProject?: boolean;
  onDeleted?: () => void;
}) {
  const location = useLocation();
  const toast = useToast();
  const [pending, setPending] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const { dueDate } = task;
  const isOverdue =
    !!dueDate &&
    task.status !== "completed" &&
    new Date(dueDate).getTime() < Date.now();
  const subtasks = task.subtasks ?? [];
  const doneSubtasks = subtasks.filter((s) => s.isCompleted).length;

  async function handleDelete() {
    setPending(true);
    try {
      await deleteTask(task._id);
      toast.success("Task deleted");
      setDeleted(true);
      onDeleted?.();
    } catch (err) {
      setConfirmOpen(false);
      toast.error(getErrorMessage(err));
    } finally {
      setPending(false);
    }
  }

  if (deleted) return null;

  return (
    <li className="task-card rounded-lg border bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className="min-w-0 flex-1 font-medium">
          <Link
            to={`/tasks/${task._id}`}
            state={{ from: location.pathname + location.search }}
            className="hover:underline focus-visible:underline"
          >
            {task.title}
          </Link>
        </h2>
        <div className="task-card-actions flex flex-wrap items-center gap-2">
          <div className="flex gap-2">
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
          </div>
          <Link
            to={`/tasks/${task._id}/edit`}
            className="rounded-md border px-3 py-1.5 text-sm font-medium"
          >
            Edit
          </Link>
          <button
            type="button"
            disabled={pending}
            onClick={() => setConfirmOpen(true)}
            className="min-h-10 rounded-md bg-red-50 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
          >
            Delete
          </button>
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
      <ConfirmDialog
        open={confirmOpen}
        title="Delete this task?"
        message={`"${task.title}" and its subtasks will be permanently deleted. This cannot be undone.`}
        confirmLabel={pending ? "Deleting…" : "Delete task"}
        pending={pending}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </li>
  );
}
