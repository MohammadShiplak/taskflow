import { Link } from "react-router";
import { PROJECT_STATUS_LABELS } from "../constants/project.constants";
import type { ProjectRef, ProjectStatus } from "../types/api";

const STATUS_STYLES: Record<ProjectStatus, string> = {
  not_started: "bg-gray-100 text-gray-700",
  active: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  archived: "bg-gray-200 text-gray-600",
};

export const ProjectStatusBadge = ({ status }: { status: ProjectStatus }) => (
  <span
    className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[status]}`}
  >
    {PROJECT_STATUS_LABELS[status]}
  </span>
);

export const ProjectChip = ({ project }: { project: ProjectRef }) => (
  <Link
    to={`/projects/${project._id}`}
    className="inline-flex items-center gap-1.5 rounded bg-gray-100 px-1.5 py-0.5 hover:underline"
  >
    <span
      aria-hidden="true"
      className="h-2.5 w-2.5 rounded-full"
      style={{ backgroundColor: project.color }}
    />
    {project.name}
  </Link>
);
