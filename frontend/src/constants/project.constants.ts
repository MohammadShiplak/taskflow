import type { ProjectSortField, ProjectStatus } from "../types/api";

export const PROJECT_STATUS_VALUES = [
  "not_started",
  "active",
  "completed",
  "archived",
] as const satisfies readonly ProjectStatus[];
export const PROJECT_SORT_VALUES = [
  "createdAt",
  "endDate",
] as const satisfies readonly ProjectSortField[];
export const DEFAULT_PROJECT_COLOR = "#3b82f6";

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  not_started: "Not started",
  active: "Active",
  completed: "Completed",
  archived: "Archived",
};
export const PROJECT_SORT_LABELS: Record<ProjectSortField, string> = {
  createdAt: "Created",
  endDate: "Deadline",
};
