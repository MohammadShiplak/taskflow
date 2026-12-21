import { api, setAccessToken } from "./client";
import type { ApiSuccess, User } from "../types/api";

export interface LoginInput {
  email: string;
  password: string;
}
export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export async function login(input: LoginInput): Promise<User> {
  const res = await api.post<ApiSuccess<{ user: User; accessToken: string }>>(
    "/auth/login",
    input,
  );
  setAccessToken(res.data.data.accessToken);
  return res.data.data.user;
}

export async function register(input: RegisterInput): Promise<User> {
  const res = await api.post<ApiSuccess<User>>("/auth/register", input);
  return res.data.data;
}

export async function logout(): Promise<void> {
  try {
    await api.post("/auth/logout");
  } finally {
    setAccessToken(null);
  }
}

export async function logoutAll(): Promise<void> {
  try {
    await api.post("/auth/logout-all");
  } finally {
    setAccessToken(null);
  }
}

export async function getMe(): Promise<User> {
  const res = await api.get<ApiSuccess<{ user: User }>>("/auth/me");
  return res.data.data.user;
}
