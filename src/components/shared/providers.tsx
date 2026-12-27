"use client";

import {
  type ReactNode,
  useState,
  useCallback,
  useMemo,
  useEffect,
  useRef,
} from "react";
import {
  AUTH_HINT_STORAGE_KEY,
  AUTH_SYNC_STORAGE_KEY,
  AuthContext,
  notifyAuthChanged,
} from "@/hooks/use-auth";
import { LoginModalContext } from "@/hooks/use-login-modal";
import { LoginModal } from "@/components/shared/login-modal";
import { LoadingProvider } from "@/components/shared/loading-provider";
import { FeatureErrorBoundary } from "@/components/shared/feature-error-boundary";
import { ToastProvider } from "@/components/shared/toast-provider";
import { onAuthStateChanged } from "firebase/auth";
import { getClientAuth, isFirebaseClientConfigured } from "@/lib/firebase/client";
import type { User } from "@/types/user";

interface ProvidersProps {
  children: ReactNode;
  user?: User | null;
}

const VISIBILITY_REFRESH_COOLDOWN_MS = 60_000;

export function Providers({ children, user: initialUser = null }: ProvidersProps) {
  const [loginOpen, setLoginOpen] = useState(false);
  const [user, setUserState] = useState<User | null>(initialUser);
  const [loading, setLoading] = useState<boolean>(!initialUser);
  const lastRefreshRef = useRef<number>(0);

  const setUser = useCallback((nextUser: User | null) => {
    setUserState(nextUser);
    setLoading(false);
    try {
      if (nextUser) localStorage.setItem(AUTH_HINT_STORAGE_KEY, "1");
      else localStorage.removeItem(AUTH_HINT_STORAGE_KEY);
    } catch {}
  }, []);

  const refreshSession = useCallback(async (signal?: AbortSignal): Promise<User | null> => {
    lastRefreshRef.current = Date.now();
    try {
      const res = await fetch("/api/v1/auth/session", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
        signal,
      });
      if (!res.ok) {
        setLoading(false);
        return null;
      }
      const json = (await res.json().catch(() => null)) as {
        data?: { user?: User | null };
      } | null;
      const serverUser = json?.data?.user ?? null;
      setUserState(serverUser);
      setLoading(false);
      try {
        if (serverUser) localStorage.setItem(AUTH_HINT_STORAGE_KEY, "1");
        else localStorage.removeItem(AUTH_HINT_STORAGE_KEY);
      } catch {}
      return serverUser;
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return null;
      }
      setLoading(false);
      return null;
    }
  }, []);

  // 1. Authoritative server cookie hydration on mount
  useEffect(() => {
    if (initialUser) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void refreshSession(controller.signal);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [initialUser, refreshSession]);

  // 2. Firebase Client auth listener (syncs instant local persistence without overriding valid cookie)
  useEffect(() => {
    if (initialUser || !isFirebaseClientConfigured) return;
    const clientAuth = getClientAuth();
    if (!clientAuth) return;

    const unsubscribe = onAuthStateChanged(clientAuth, (fbUser) => {
      if (fbUser) {
        setUserState((prev) => {
          if (prev && prev.uid === fbUser.uid) return prev;
          return {
            uid: fbUser.uid,
            name: fbUser.displayName || "",
            email: fbUser.email || "",
            avatar: fbUser.photoURL || "",
            createdAt: prev?.createdAt ?? 0,
            updatedAt: prev?.updatedAt ?? 0,
          };
        });
        setLoading(false);
        notifyAuthChanged(true);
      }
      // Note: Do NOT wipe `user` purely because Firebase client returned null —
      // the authoritative HttpOnly server cookie may still be valid.
    });
    return () => unsubscribe();
  }, [initialUser]);

  // 3. Cross-tab storage sync & throttled visibility refresh (zero polling!)
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === AUTH_SYNC_STORAGE_KEY) {
        void refreshSession();
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - lastRefreshRef.current < VISIBILITY_REFRESH_COOLDOWN_MS) return;
      void refreshSession();
    };

    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [refreshSession]);

  const openLogin = useCallback(() => setLoginOpen(true), []);
  const closeLogin = useCallback(() => setLoginOpen(false), []);
  const loginModalValue = useMemo(
    () => ({ open: loginOpen, openLogin, closeLogin }),
    [loginOpen, openLogin, closeLogin]
  );

  const authValue = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      setUser,
      refreshSession: () => refreshSession(),
    }),
    [user, loading, setUser, refreshSession]
  );

  return (
    <AuthContext.Provider value={authValue}>
      <LoginModalContext.Provider value={loginModalValue}>
        <ToastProvider>
          <LoadingProvider>
            <FeatureErrorBoundary featureName="Application view">
              {children}
            </FeatureErrorBoundary>
            <FeatureErrorBoundary featureName="Sign-in modal" compact>
              <LoginModal />
            </FeatureErrorBoundary>
          </LoadingProvider>
        </ToastProvider>
      </LoginModalContext.Provider>
    </AuthContext.Provider>
  );
}
