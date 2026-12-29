import { api } from "./client";
import type { ApiSuccess, DashboardData } from "../types/api";

export async function getDashboard(
  weeks: number,
  signal?: AbortSignal,
): Promise<DashboardData> {
  const res = await api.get<ApiSuccess<DashboardData>>("/dashboard", {
    params: { weeks },
    signal,
  });
  return res.data.data;
}
