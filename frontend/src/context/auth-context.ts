import { createContext } from "react";
import type { LoginInput } from "../api/auth.api";
import type { User } from "../types/api";
import type { AuthState } from "./authReducer";

export interface AuthContextValue {
  status: AuthState["status"];
  user: User | null;
  login: (input: LoginInput) => Promise<void>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
