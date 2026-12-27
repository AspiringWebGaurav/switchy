"use client";

import { createContext, useContext } from "react";
import type { User } from "@/types/user";

export const AUTH_SYNC_STORAGE_KEY = "switchy-auth-sync";
export const AUTH_HINT_STORAGE_KEY = "switchy-auth-hint";

export function notifyAuthChanged(isSignedIn: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (isSignedIn) {
      localStorage.setItem(AUTH_HINT_STORAGE_KEY, "1");
    } else {
      localStorage.removeItem(AUTH_HINT_STORAGE_KEY);
    }
    localStorage.setItem(AUTH_SYNC_STORAGE_KEY, String(Date.now()));
  } catch {
    // Ignore storage access errors in private/restricted browsers
  }
}

export interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  refreshSession: () => Promise<User | null>;
}

export const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  isAuthenticated: false,
  setUser: () => {},
  refreshSession: async () => null,
});

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
