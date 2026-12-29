import { useCallback } from "react";
import { getDashboard } from "../api/dashboard.api";
import { useFetch } from "./useFetch";

export function useDashboard(weeks: number) {
  const fetcher = useCallback(
    (signal: AbortSignal) => getDashboard(weeks, signal),
    [weeks],
  );
  return useFetch(fetcher);
}
