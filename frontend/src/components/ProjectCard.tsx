import { useState } from "react";
import { Link } from "react-router";
import { deleteProject } from "../api/projects.api";
import { getErrorMessage } from "../api/client";
import { useToast } from "../hooks/useToast";
import { formatDate } from "../lib/dates";
import type { Project } from "../types/api";
import { ConfirmDialog } from "./ConfirmDialog";
import { ProgressBar } from "./ProgressBar";
import { ProjectStatusBadge } from "./ProjectBadges";

export function ProjectCard({
  project,
  onDeleted,
}: {
  project: Project;
  onDeleted?: () => void;
}) {
  const toast = useToast();
  const [pending, setPending] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const percent = project.completionPercentage ?? 0;

  async function handleDelete() {
    setPending(true);
    try {
      await deleteProject(project._id);
      toast.success("Project deleted");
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
    <li className="project-card overflow-hidden rounded-lg border bg-white shadow-sm">
      <div
        aria-hidden="true"
        className="h-1.5"
        style={{ backgroundColor: project.color }}
      />
      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-medium">
            <Link to={`/projects/${project._id}`} className="hover:underline">
              {project.name}
            </Link>
          </h2>
          <ProjectStatusBadge status={project.status} />
        </div>
        {project.description && (
          <p className="line-clamp-2 text-sm text-gray-600">
            {project.description}
          </p>
        )}
        <div className="space-y-1">
          <ProgressBar value={percent} label={`${project.name} completion`} />
          <p className="text-xs text-gray-500">
            {percent}% · {project.taskCount ?? 0} tasks
          </p>
        </div>
        {project.endDate && (
          <p className="text-xs text-gray-500">
            Deadline {formatDate(project.endDate)}
          </p>
        )}
        <div className="project-card-actions flex flex-wrap gap-2 border-t border-gray-100 pt-3">
          <Link
            to={`/projects/${project._id}/edit`}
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
      <ConfirmDialog
        open={confirmOpen}
        title="Delete this project?"
        message={`"${project.name}" will be deleted. Its ${project.taskCount ?? 0} tasks are kept and become unassigned.`}
        confirmLabel={pending ? "Deleting…" : "Delete project"}
        pending={pending}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </li>
  );
}
