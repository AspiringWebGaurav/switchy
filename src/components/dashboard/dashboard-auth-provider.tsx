"use client";

import { type ReactNode, useEffect } from "react";
import { AuthContext, useAuth } from "@/hooks/use-auth";
import type { User } from "@/types/user";

interface DashboardAuthProviderProps {
  user: User;
  children: ReactNode;
}

export function DashboardAuthProvider({ user, children }: DashboardAuthProviderProps) {
  const parentAuth = useAuth();

  // Keep the root Providers auth state in sync with the server-verified dashboard session
  // so navigating back to "/" or other public routes immediately shows "Dashboard".
  useEffect(() => {
    parentAuth.setUser(user);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.uid, user.name, user.email, user.avatar]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading: false,
        isAuthenticated: true,
        setUser: parentAuth.setUser,
        refreshSession: parentAuth.refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
