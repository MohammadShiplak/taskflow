import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import * as authApi from "../api/auth.api";
import { refreshAccessToken, setAuthFailureHandler } from "../api/client";
import { AuthContext, type AuthContextValue } from "./auth-context";
import { authReducer, initialAuthState } from "./authReducer";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialAuthState);

  // 1) Restore the session on app load.
  useEffect(() => {
    let ignore = false;

    (async () => {
      try {
        await refreshAccessToken();
        const user = await authApi.getMe();
        if (!ignore) dispatch({ type: "AUTHENTICATED", user });
      } catch {
        if (!ignore) dispatch({ type: "UNAUTHENTICATED" });
      }
    })();

    return () => {
      ignore = true;
    };
  }, []);

  // 2) Let the API client tell us when a mid-session refresh fails.
  useEffect(() => {
    setAuthFailureHandler(() => dispatch({ type: "UNAUTHENTICATED" }));
    return () => setAuthFailureHandler(null);
  }, []);

  const login = useCallback(async (input: authApi.LoginInput) => {
    const user = await authApi.login(input);
    dispatch({ type: "AUTHENTICATED", user });
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Server unreachable: we still log out locally.
    }
    dispatch({ type: "UNAUTHENTICATED" });
  }, []);

  const logoutAll = useCallback(async () => {
    try {
      await authApi.logoutAll();
    } finally {
      dispatch({ type: "UNAUTHENTICATED" });
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status: state.status,
      user: state.user,
      login,
      logout,
      logoutAll,
    }),
    [state.status, state.user, login, logout, logoutAll],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
