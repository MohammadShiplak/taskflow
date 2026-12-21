import { api } from "./client";
import type {
  ApiSuccess,
  ListTasksParams,
  PaginationMeta,
  Task,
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
