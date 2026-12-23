import { useCallback } from "react";
import { getProject, listProjects } from "../api/projects.api";
import type { ListProjectsParams, ProjectRef } from "../types/api";
import { useFetch } from "./useFetch";

export function useProjects(params: ListProjectsParams) {
  const fetcher = useCallback(
    (signal: AbortSignal) => listProjects(params, signal),
    [params],
  );
  return useFetch(fetcher);
}

export function useProject(id: string) {
  const fetcher = useCallback(
    (signal: AbortSignal) => getProject(id, signal),
    [id],
  );
  return useFetch(fetcher);
}

const OPTIONS_PARAMS: ListProjectsParams = {
  page: 1,
  limit: 100,
  sortBy: "createdAt",
  order: "desc",
};

// For dropdowns. Known limit: the first 100 projects (see Exercise 3).
export function useProjectOptions() {
  const fetcher = useCallback(
    async (signal: AbortSignal): Promise<ProjectRef[]> => {
      const { items } = await listProjects(OPTIONS_PARAMS, signal);
      return items
        .map(({ _id, name, color }) => ({ _id, name, color }))
        .sort((a, b) => a.name.localeCompare(b.name));
    },
    [],
  );
  return useFetch(fetcher);
}
