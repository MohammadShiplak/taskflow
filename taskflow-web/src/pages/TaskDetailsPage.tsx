import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { getErrorMessage } from "../api/client";
import {
  addSubtask,
  deleteSubtask,
  deleteTask,
  updateSubtask,
  updateTask,
} from "../api/tasks.api";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { SubtaskSection } from "../components/SubtaskSection";
import { PriorityBadge, StatusBadge } from "../components/TaskBadges";
import { TaskLoadState } from "../components/TaskLoadState";
import { useTask } from "../hooks/useTask";
import { useToast } from "../hooks/useToast";
import { formatDate, formatDateTime } from "../lib/dates";
import type { Subtask, Task } from "../types/api";

const actionButton =
  "rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-gray-100 disabled:opacity-50";

export default function TaskDetailsPage() {
  const { id = "" } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const { state, replaceTask, reload } = useTask(id);
  const [pending, setPending] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const backTo = (location.state as { from?: string } | null)?.from ?? "/tasks";

  if (state.status !== "success")
    return <TaskLoadState state={state} reload={reload} />;
  const task = state.task;

  async function runAction(
    action: () => Promise<Task>,
    successMessage?: string,
  ) {
    setPending(true);
    try {
      replaceTask(await action());
      if (successMessage) toast.success(successMessage);
      return true;
    } catch (err) {
      toast.error(getErrorMessage(err));
      return false;
    } finally {
      setPending(false);
    }
  }

  async function handleDelete() {
    setPending(true);
    try {
      await deleteTask(task._id);
      toast.success("Task deleted");
      navigate(backTo, { replace: true });
    } catch (err) {
      setConfirmOpen(false);
      toast.error(getErrorMessage(err));
    } finally {
      setPending(false);
    }
  }

  const toggleCompleted = () =>
    runAction(
      () =>
        updateTask(task._id, {
          status: task.status === "completed" ? "todo" : "completed",
        }),
      task.status === "completed" ? "Task reopened" : "Task completed",
    );
  const toggleArchived = () =>
    runAction(
      () => updateTask(task._id, { isArchived: !task.isArchived }),
      task.isArchived ? "Task unarchived" : "Task archived",
    );

  return (
    <article className="task-detail-page mx-auto max-w-3xl space-y-6">
      <Link to={backTo} className="text-sm text-blue-600 hover:underline">
        ← Back to tasks
      </Link>

      <header className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="break-words text-2xl font-bold">{task.title}</h1>
          <div className="flex flex-wrap gap-2">
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
            {task.isArchived && (
              <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-700">
                Archived
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={actionButton}
            disabled={pending}
            onClick={toggleCompleted}
          >
            {task.status === "completed" ? "Reopen" : "Mark completed"}
          </button>
          <Link to={`/tasks/${task._id}/edit`} className={actionButton}>
            Edit
          </Link>
          <button
            type="button"
            className={actionButton}
            disabled={pending}
            onClick={toggleArchived}
          >
            {task.isArchived ? "Unarchive" : "Archive"}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => setConfirmOpen(true)}
            className={`${actionButton} border-red-300 text-red-700`}
          >
            Delete
          </button>
        </div>
      </header>

      <section
        aria-label="Details"
        className="space-y-4 rounded-lg border bg-white p-4"
      >
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-medium text-gray-500">Due</dt>
            <dd>{task.dueDate ? formatDate(task.dueDate) : "No due date"}</dd>
          </div>
          <div>
            <dt className="font-medium text-gray-500">Tags</dt>
            <dd>
              {task.tags.length > 0
                ? task.tags.map((t) => `#${t}`).join(" ")
                : "None"}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-gray-500">Created</dt>
            <dd>{formatDateTime(task.createdAt)}</dd>
          </div>
          <div>
            <dt className="font-medium text-gray-500">Last updated</dt>
            <dd>{formatDateTime(task.updatedAt)}</dd>
          </div>
          {task.completedAt && (
            <div>
              <dt className="font-medium text-gray-500">Completed</dt>
              <dd>{formatDateTime(task.completedAt)}</dd>
            </div>
          )}
        </dl>

        {task.description ? (
          <p className="whitespace-pre-wrap break-words text-gray-800">
            {task.description}
          </p>
        ) : (
          <p className="italic text-gray-500">No description</p>
        )}
      </section>

      <SubtaskSection
        subtasks={task.subtasks}
        pending={pending}
        onAdd={(title) => runAction(() => addSubtask(task._id, title))}
        onToggle={(s: Subtask) =>
          void runAction(() =>
            updateSubtask(task._id, s._id, { isCompleted: !s.isCompleted }),
          )
        }
        onDelete={(s: Subtask) =>
          void runAction(
            () => deleteSubtask(task._id, s._id),
            "Subtask deleted",
          )
        }
      />

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this task?"
        message={`"${task.title}" and its subtasks will be permanently deleted. This cannot be undone.`}
        confirmLabel={pending ? "Deleting…" : "Delete task"}
        pending={pending}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </article>
  );
}
