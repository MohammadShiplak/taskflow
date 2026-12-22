export type TaskStatus = "todo" | "in_progress" | "completed";
export type TaskPriority = "low" | "medium" | "high" | "urgent";
export type ProjectStatus = "not_started" | "active" | "completed" | "archived";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}
export interface ApiSuccess<T> {
  status: "success";
  data: T;
  meta?: PaginationMeta;
}
export interface ApiFailure {
  status: "fail" | "error";
  message: string;
  errors?: { field: string; message: string }[];
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  createdAt: string;
}
export interface Subtask {
  _id: string;
  title: string;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}
export interface Task {
  _id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  priorityRank: number;
  dueDate?: string | null;
  startDate?: string | null;
  completedAt?: string;
  tags: string[];
  isArchived: boolean;
  owner: string;
  project: string | null;
  subtasks: Subtask[];
  createdAt: string;
  updatedAt: string;
}
export interface Project {
  _id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  startDate?: string;
  endDate?: string;
  color: string;
  owner: string;
  taskCount?: number;
  completionPercentage?: number;
  createdAt: string;
  updatedAt: string;
}
export type SortField =
  | "createdAt"
  | "updatedAt"
  | "dueDate"
  | "priority"
  | "title";
export type SortOrder = "asc" | "desc";

export interface Paginated<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface ListTasksParams {
  page: number;
  limit: number;
  sortBy: SortField;
  order: SortOrder;
  search?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  project?: string;
  tags?: string[];
  overdue?: true; // type forbids `false`: omit the param for "any"
  isArchived?: true;
}
export interface TaskInput {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null; // "YYYY-MM-DD", or null to clear
  tags: string[];
}
export type TaskUpdate = Partial<TaskInput> & { isArchived?: boolean };
export interface SubtaskUpdate {
  title?: string;
  isCompleted?: boolean;
}
