import { Link } from "react-router";
import { formatDate } from "../lib/dates";
import type { Project } from "../types/api";
import { ProgressBar } from "./ProgressBar";
import { ProjectStatusBadge } from "./ProjectBadges";

export function ProjectCard({ project }: { project: Project }) {
  const percent = project.completionPercentage ?? 0;
  return (
    <li className="overflow-hidden rounded-lg border bg-white shadow-sm">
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
      </div>
    </li>
  );
}
