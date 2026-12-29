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
  project: ProjectRef | null;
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
  project: string | null;
  tags: string[];
}
export type TaskUpdate = Partial<TaskInput> & { isArchived?: boolean };
export interface SubtaskUpdate {
  title?: string;
  isCompleted?: boolean;
}
export interface ProjectRef {
  _id: string;
  name: string;
  color: string;
}

export interface TaskSummary {
  _id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string | null;
  project: ProjectRef | null;
}
export interface DashboardData {
  summary: {
    totalTasks: number;
    todoTasks: number;
    inProgressTasks: number;
    completedTasks: number;
    overdueTasks: number;
    completionPercentage: number;
    totalProjects: number;
    activeProjects: number;
    completedProjects: number;
  };
  tasksByStatus: { status: TaskStatus; count: number }[];
  tasksByPriority: { priority: TaskPriority; count: number }[];
  completedPerWeek: { weekStart: string; count: number }[];
  upcomingDeadlines: TaskSummary[];
  recentTasks: TaskSummary[];
  projectProgress: {
    _id: string;
    name: string;
    color: string;
    taskCount: number;
    completionPercentage: number;
  }[];
}
// In Project:   startDate?: string | null;  endDate?: string | null;
// In TaskInput: project: string | null;

export interface ProjectInput {
  name: string;
  description: string;
  status: ProjectStatus;
  startDate: string | null;
  endDate: string | null;
  color: string;
}
export type ProjectSortField = "createdAt" | "endDate";
export interface ListProjectsParams {
  page: number;
  limit: number;
  sortBy: ProjectSortField;
  order: SortOrder;
  search?: string;
  status?: ProjectStatus;
}
