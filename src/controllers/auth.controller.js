import {
  getCurrentUser,
  loginUser,
  logoutAll,
  logoutSession,
  refreshSession,
  registerUser,
} from "../services/auth.service.js";
import { env } from "../config/env.js";
import { REFRESH_TTL_MS } from "../utils/tokens.js";

const COOKIE_NAME = "refreshToken";
const baseCookie = {
  httpOnly: true,
  secure: env.nodeEnv === "production",
  sameSite: "strict",
  path: "/api/v1/auth",
};
const setRefreshCookie = (res, token) =>
  res.cookie(COOKIE_NAME, token, { ...baseCookie, maxAge: REFRESH_TTL_MS });
const clearRefreshCookie = (res) => res.clearCookie(COOKIE_NAME, baseCookie);

export async function register(req, res) {
  const user = await registerUser(req.validatedBody);
  res.status(201).json({ status: "success", data: { user } });
}
export async function login(req, res) {
  const { refreshToken, ...result } = await loginUser(req.validatedBody);

  setRefreshCookie(res, refreshToken);
  res.status(200).json({
    status: "success",
    data: result,
  });
}

export async function refresh(req, res, next) {
  try {
    const { accessToken, refreshToken } = await refreshSession(
      req.cookies?.[COOKIE_NAME],
    );
    setRefreshCookie(res, refreshToken);
    res.status(200).json({ status: "success", data: { accessToken } });
  } catch (err) {
    clearRefreshCookie(res);
    next(err);
  }
}

export async function logout(req, res) {
  await logoutSession(req.cookies?.[COOKIE_NAME]);
  clearRefreshCookie(res);
  res.status(204).send();
}

export async function logoutAllDevices(req, res) {
  await logoutAll(req.user.id);
  clearRefreshCookie(res);
  res.status(204).send();
}

export async function me(req, res) {
  const user = await getCurrentUser(req.user.id);
  res.status(200).json({ status: "success", data: { user } });
}
