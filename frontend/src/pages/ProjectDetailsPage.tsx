import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { getErrorMessage } from "../api/client";
import { deleteProject, updateProject } from "../api/projects.api";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { LoadState } from "../components/LoadState";
import { ProgressBar } from "../components/ProgressBar";
import { ProjectStatusBadge } from "../components/ProjectBadges";
import { TaskItem } from "../components/TaskItem";
import { useProject } from "../hooks/useProjects";
import { useTasks } from "../hooks/useTasks";
import { useToast } from "../hooks/useToast";
import { formatDate } from "../lib/dates";
import type { ListTasksParams, Project } from "../types/api";

const actionButton =
  "rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-gray-100 disabled:opacity-50";

export default function ProjectDetailsPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { state, setData, reload } = useProject(id);
  const [pending, setPending] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  // The first 10 tasks of this project: reuses the 4.6 hook unchanged.
  const taskParams = useMemo<ListTasksParams>(
    () => ({
      page: 1,
      limit: 10,
      sortBy: "createdAt",
      order: "desc",
      project: id,
    }),
    [id],
  );
  const tasks = useTasks(taskParams);

  if (state.status !== "success") {
    return (
      <LoadState
        state={state}
        reload={reload}
        noun="project"
        backTo="/projects"
        backLabel="Back to projects"
      />
    );
  }
  const project = state.data;
  const percent = project.completionPercentage ?? 0;

  async function runAction(
    action: () => Promise<Project>,
    successMessage: string,
  ) {
    setPending(true);
    try {
      setData(await action());
      toast.success(successMessage);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setPending(false);
    }
  }

  async function handleDelete() {
    setPending(true);
    try {
      await deleteProject(project._id);
      toast.success("Project deleted");
      navigate("/projects", { replace: true });
    } catch (err) {
      setConfirmOpen(false);
      toast.error(getErrorMessage(err));
    } finally {
      setPending(false);
    }
  }

  const isArchived = project.status === "archived";
  const toggleArchived = () =>
    runAction(
      () =>
        updateProject(project._id, {
          status: isArchived ? "active" : "archived",
        }),
      isArchived ? "Project reactivated" : "Project archived",
    );

  return (
    <article className="project-detail-page mx-auto max-w-4xl space-y-6">
      <Link to="/projects" className="text-sm text-blue-600 hover:underline">
        ← Back to projects
      </Link>

      <header className="overflow-hidden rounded-lg border bg-white">
        <div
          aria-hidden="true"
          className="h-2"
          style={{ backgroundColor: project.color }}
        />
        <div className="space-y-4 p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h1 className="break-words text-2xl font-bold">{project.name}</h1>
            <ProjectStatusBadge status={project.status} />
          </div>

          {project.description && (
            <p className="whitespace-pre-wrap break-words text-gray-700">
              {project.description}
            </p>
          )}

          <dl className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
            <div>
              <dt className="font-medium text-gray-500">Start</dt>
              <dd>
                {project.startDate ? formatDate(project.startDate) : "Not set"}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-gray-500">Deadline</dt>
              <dd>
                {project.endDate ? formatDate(project.endDate) : "Not set"}
              </dd>
            </div>
          </dl>

          <div className="space-y-1">
            <ProgressBar value={percent} label="Project completion" />
            <p className="text-sm text-gray-600">
              {percent}% complete · {project.taskCount ?? 0} tasks
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link to={`/projects/${project._id}/edit`} className={actionButton}>
              Edit
            </Link>
            <button
              type="button"
              className={actionButton}
              disabled={pending}
              onClick={toggleArchived}
            >
              {isArchived ? "Reactivate" : "Archive"}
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
        </div>
      </header>

      <section aria-labelledby="project-tasks-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="project-tasks-heading" className="text-lg font-semibold">
            Tasks
          </h2>
          <div className="flex gap-4 text-sm">
            <Link
              to={`/tasks/new?project=${project._id}`}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#5146c7] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#4035ad] focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M10 4v12M4 10h12" />
              </svg>
              Add task
            </Link>
            <Link
              to={`/tasks?project=${project._id}`}
              className="text-blue-600 hover:underline"
            >
              View all
            </Link>
          </div>
        </div>

        {tasks.status === "error" ? (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-4"
          >
            <p className="text-red-800">{tasks.error}</p>
            <button
              type="button"
              onClick={tasks.reload}
              className="mt-2 text-sm underline"
            >
              Try again
            </button>
          </div>
        ) : tasks.items.length === 0 ? (
          <p
            className="text-sm text-gray-600"
            role={tasks.status === "loading" ? "status" : undefined}
          >
            {tasks.status === "loading"
              ? "Loading tasks…"
              : "No tasks in this project yet."}
          </p>
        ) : (
          <>
            <ul className="space-y-3">
              {tasks.items.map((task) => (
                <TaskItem
                  key={task._id}
                  task={task}
                  showProject={false}
                  onDeleted={() => {
                    tasks.reload();
                    reload();
                  }}
                />
              ))}
            </ul>
            {tasks.meta && tasks.meta.total > tasks.items.length && (
              <p className="text-sm text-gray-600">
                Showing {tasks.items.length} of {tasks.meta.total}
              </p>
            )}
          </>
        )}
      </section>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this project?"
        message={`"${project.name}" will be deleted. Its ${project.taskCount ?? 0} tasks are kept and become unassigned.`}
        confirmLabel={pending ? "Deleting…" : "Delete project"}
        pending={pending}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </article>
  );
}
