import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import type { ApiFailure, ApiSuccess } from "../types/api";

if (typeof window !== "undefined") window.localStorage.removeItem("JWT");

let accessToken: string | null = null;
export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

let onAuthFailure: (() => void) | null = null;
export const setAuthFailureHandler = (fn: (() => void) | null) => {
  onAuthFailure = fn;
};

export const api = axios.create({ baseURL: "/api/v1", withCredentials: true });
const bare = axios.create({ baseURL: "/api/v1", withCredentials: true });

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

let refreshPromise: Promise<string> | null = null;

export function refreshAccessToken(): Promise<string> {
  refreshPromise ??= bare
    .post<ApiSuccess<{ accessToken: string }>>("/auth/refresh")
    .then((res) => {
      setAccessToken(res.data.data.accessToken);
      return res.data.data.accessToken;
    })
    .finally(() => {
      refreshPromise = null;
    });
  return refreshPromise;
}

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };
const NO_REFRESH = [
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
];

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;

    if (
      error.response?.status === 401 &&
      original &&
      !original._retried &&
      !NO_REFRESH.includes(original.url ?? "")
    ) {
      original._retried = true;
      try {
        await refreshAccessToken();
        return api(original);
      } catch {
        setAccessToken(null);
        onAuthFailure?.();
      }
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiFailure>(error)) {
    return error.response?.data?.message ?? "Network error. Please try again.";
  }
  return "Something went wrong.";
}

export function getFieldErrors(error: unknown): Record<string, string> {
  if (!axios.isAxiosError<ApiFailure>(error)) return {};
  return Object.fromEntries(
    (error.response?.data?.errors ?? []).map((e) => [e.field, e.message]),
  );
}
export function getStatusCode(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}

export function isRequestCancelled(error: unknown): boolean {
  return axios.isCancel(error);
}
