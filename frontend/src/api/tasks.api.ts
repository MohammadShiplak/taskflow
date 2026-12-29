import { api } from "./client";
import type {
  ApiSuccess,
  ListTasksParams,
  PaginationMeta,
  Task,
  TaskInput,
  TaskUpdate,
  SubtaskUpdate,
} from "../types/api";

interface ListTasksResponse {
  tasks: Task[];
  meta: PaginationMeta;
}

export async function listTasks(
  params: ListTasksParams,
  signal?: AbortSignal,
): Promise<{ items: Task[]; meta: PaginationMeta }> {
  const res = await api.get<ApiSuccess<ListTasksResponse>>("/tasks", {
    params: { ...params, tags: params.tags?.join(",") },
    signal,
  });

  return { items: res.data.data.tasks, meta: res.data.data.meta };
}

export async function getTask(
  id: string,
  signal?: AbortSignal,
): Promise<Task> {
  const res = await api.get<ApiSuccess<{ task: Task }>>(`/tasks/${id}`, {
    signal,
  });
  return res.data.data.task;
}

export async function createTask(input: TaskInput): Promise<Task> {
  const res = await api.post<ApiSuccess<{ task: Task }>>("/tasks", input);
  return res.data.data.task;
}

export async function updateTask(
  id: string,
  changes: TaskUpdate,
): Promise<Task> {
  const res = await api.patch<ApiSuccess<{ task: Task }>>(
    `/tasks/${id}`,
    changes,
  );
  return res.data.data.task;
}

export async function deleteTask(id: string): Promise<void> {
  await api.delete(`/tasks/${id}`);
}

export async function addSubtask(taskId: string, title: string): Promise<Task> {
  const res = await api.post<ApiSuccess<{ task: Task }>>(
    `/tasks/${taskId}/subtasks`,
    { title },
  );
  return res.data.data.task;
}

export async function updateSubtask(
  taskId: string,
  subtaskId: string,
  changes: SubtaskUpdate,
): Promise<Task> {
  const res = await api.patch<ApiSuccess<{ task: Task }>>(
    `/tasks/${taskId}/subtasks/${subtaskId}`,
    changes,
  );
  return res.data.data.task;
}

export async function deleteSubtask(
  taskId: string,
  subtaskId: string,
): Promise<Task> {
  const res = await api.delete<ApiSuccess<{ task: Task }>>(
    `/tasks/${taskId}/subtasks/${subtaskId}`,
  );
  return res.data.data.task;
}
