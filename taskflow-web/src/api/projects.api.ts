import { api } from "./client";
import type {
  ApiSuccess,
  ListProjectsParams,
  PaginationMeta,
  Project,
  ProjectInput,
} from "../types/api";

interface ListProjectsResponse {
  projects: Project[];
  meta: PaginationMeta;
}

export async function listProjects(
  params: ListProjectsParams,
  signal?: AbortSignal,
): Promise<{ items: Project[]; meta: PaginationMeta }> {
  const res = await api.get<ApiSuccess<ListProjectsResponse>>("/projects", {
    params,
    signal,
  });

  return { items: res.data.data.projects, meta: res.data.data.meta };
}

export async function getProject(
  id: string,
  signal?: AbortSignal,
): Promise<Project> {
  const res = await api.get<ApiSuccess<{ project: Project }>>(
    `/projects/${id}`,
    { signal },
  );
  return res.data.data.project;
}

export async function createProject(input: ProjectInput): Promise<Project> {
  const res = await api.post<ApiSuccess<{ project: Project }>>(
    "/projects",
    input,
  );
  return res.data.data.project;
}

export async function updateProject(
  id: string,
  changes: Partial<ProjectInput>,
): Promise<Project> {
  const res = await api.patch<ApiSuccess<{ project: Project }>>(
    `/projects/${id}`,
    changes,
  );
  return res.data.data.project;
}

export async function deleteProject(id: string): Promise<void> {
  await api.delete(`/projects/${id}`);
}
