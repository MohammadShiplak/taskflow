import type { User } from "../types/api";

export type AuthState =
  | { status: "loading"; user: null }
  | { status: "authenticated"; user: User }
  | { status: "unauthenticated"; user: null };

export type AuthAction =
  | { type: "AUTHENTICATED"; user: User }
  | { type: "UNAUTHENTICATED" };

export const initialAuthState: AuthState = { status: "loading", user: null };

export function authReducer(_state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "AUTHENTICATED":
      return { status: "authenticated", user: action.user };
    case "UNAUTHENTICATED":
      return { status: "unauthenticated", user: null };
  }
}
