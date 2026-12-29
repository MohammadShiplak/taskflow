import type { SortField, TaskPriority, TaskStatus } from "../types/api";

export const TASK_STATUS_VALUES = [
  "todo",
  "in_progress",
  "completed",
] as const satisfies readonly TaskStatus[];
export const TASK_PRIORITY_VALUES = [
  "low",
  "medium",
  "high",
  "urgent",
] as const satisfies readonly TaskPriority[];
export const SORT_FIELD_VALUES = [
  "createdAt",
  "updatedAt",
  "dueDate",
  "priority",
  "title",
] as const satisfies readonly SortField[];
export const PAGE_SIZES = [10, 20, 50] as const;
export const MAX_SUBTASKS = 50;

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  completed: "Completed",
};
export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};
export const SORT_LABELS: Record<SortField, string> = {
  createdAt: "Created",
  updatedAt: "Last updated",
  dueDate: "Due date",
  priority: "Priority",
  title: "Title",
};
