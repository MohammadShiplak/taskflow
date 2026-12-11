import {
  getCurrentUser,
  loginUser,
  logoutAll,
  logoutSession,
  refreshSession,
  registerUser,
} from "../services/auth.service.js";
import { REFRESH_TTL_MS } from "../utils/tokens.js";

const COOKIE_NAME = "refreshToken";
const baseCookie = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/api/v1/auth",
};
const setRefreshCookie = (res, token) =>
  res.cookie(COOKIE_NAME, token, { ...baseCookie, maxAge: REFRESH_TTL_MS });
const clearRefreshCookie = (res) => res.clearCookie(COOKIE_NAME, baseCookie);

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const user = await registerUser({ name, email, password });
    res.status(201).json({ status: "success", data: { user } });
  } catch (err) {
    next(err);
  }
}
export async function login(req, res, next) {
  try {
    const { refreshToken, ...result } = await loginUser(req.body ?? {});

    setRefreshCookie(res, refreshToken);
    res.status(200).json({
      message: "Login successful",
      ...result,
    });
  } catch (err) {
    next(err);
  }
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

export async function logout(req, res, next) {
  try {
    await logoutSession(req.cookies?.[COOKIE_NAME]);
    clearRefreshCookie(res);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function logoutAllDevices(req, res, next) {
  try {
    await logoutAll(req.user.id);
    clearRefreshCookie(res);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function me(req, res, next) {
  try {
    const user = await getCurrentUser(req.user.id);
    res.status(200).json({ status: "success", data: { user } });
  } catch (err) {
    next(err);
  }
}
