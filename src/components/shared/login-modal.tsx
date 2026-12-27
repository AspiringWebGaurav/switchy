"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { signInWithPopup } from "firebase/auth";
import { getClientAuth, getGoogleProvider } from "@/lib/firebase/client";
import { useLoginModal } from "@/hooks/use-login-modal";
import { notifyAuthChanged, useAuth } from "@/hooks/use-auth";
import { useLoading } from "@/components/shared/loading-provider";
import { resilientFetch } from "@/lib/resilience";
import { CLIENT_FETCH_TIMEOUT_MS } from "@/config/constants";
import { LogoMark } from "@/components/shared/logo";
import { X } from "lucide-react";

const RETURNING_KEY = "switchyy_returning";

function getTimeGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function LoginModal() {
  const router = useRouter();
  const { open, closeLogin } = useLoginModal();
  const { refreshSession } = useAuth();
  const { showLoading } = useLoading();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isReturning, setIsReturning] = useState(false);
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleClose = useCallback(() => {
    if (success || loading) return;
    setLoading(false);
    setError(null);
    closeLogin();
  }, [success, loading, closeLogin]);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
        redirectTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        setIsReturning(localStorage.getItem(RETURNING_KEY) === "1");
      } catch {}
    }, 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, handleClose]);

  const greeting = useMemo(() => {
    if (isReturning) {
      return pickRandom(["Welcome back", "Hey again", "Good to see you"]);
    }
    return pickRandom([getTimeGreeting(), "Hello there", "Welcome"]);
  }, [isReturning, open]); // eslint-disable-line react-hooks/exhaustive-deps

  const successGreeting = useMemo(() => {
    if (isReturning) {
      return pickRandom(["Welcome back!", "Good to see you!", "Hey again!"]);
    }
    return pickRandom(["You're all set!", "Let's go!", "Welcome aboard!"]);
  }, [isReturning, success]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleLogin() {
    try {
      setLoading(true);
      setError(null);
      const clientAuth = getClientAuth();
      if (!clientAuth) {
        setError("Firebase client SDK is not configured. Check .env.local.");
        return;
      }
      const result = await signInWithPopup(clientAuth, getGoogleProvider());
      const idToken = await result.user.getIdToken();

      const res = await resilientFetch("/api/v1/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
        timeoutMs: CLIENT_FETCH_TIMEOUT_MS,
        circuit: "api:auth",
      });

      if (res.ok) {
        try {
          localStorage.setItem(RETURNING_KEY, "1");
        } catch {}
        notifyAuthChanged(true);
        await refreshSession();
        setSuccess(true);
        redirectTimerRef.current = setTimeout(() => {
          showLoading("Entering dashboard...");
          closeLogin();
          router.push("/dashboard");
          router.refresh();
        }, 700);
      } else {
        setError("Failed to create session. Please try again.");
      }
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      const cancelCodes = [
        "auth/popup-closed-by-user",
        "auth/cancelled-popup-request",
        "auth/popup-blocked",
        "auth/user-cancelled",
      ];
      if (code && cancelCodes.includes(code)) {
        setLoading(false);
        closeLogin();
        return;
      }
      if (code === "auth/multi-factor-auth-required") {
        setError("Two-factor verification is required for this account. Complete MFA challenge to continue.");
        return;
      }
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={handleClose}
            className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-[3px] dark:bg-black/60"
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            role="dialog"
            aria-modal="true"
            aria-label="Sign in to Switchy"
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center px-3 py-4 sm:px-4"
          >
            <div className="pointer-events-auto relative max-h-[90dvh] w-full max-w-[380px] overflow-y-auto rounded-2xl border border-slate-900/12 bg-white/95 p-6 shadow-[0_28px_70px_-18px_rgba(15,23,42,0.28)] backdrop-blur-xl dark:border-white/12 dark:bg-[#14161c]/95 dark:shadow-[0_28px_80px_-16px_rgba(0,0,0,0.72)] sm:p-7">
              {!success && (
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={loading}
                  aria-label="Close sign in dialog"
                  className="absolute right-4 top-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-900/6 hover:text-slate-800 disabled:opacity-50 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}

              <AnimatePresence mode="wait">
                {success ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.24 }}
                    className="flex flex-col items-center py-4"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", duration: 0.45, bounce: 0.35 }}
                      className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/12"
                    >
                      <svg
                        className="h-6 w-6 text-emerald-500"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.5}
                      >
                        <motion.path
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.35, delay: 0.15 }}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </motion.div>
                    <p className="text-[16px] font-bold text-[#0f172a] dark:text-[#f5f5f6]">
                      {successGreeting}
                    </p>
                    <p className="mt-1 text-[13px] text-[#475569] dark:text-[#a3a3ab]">
                      Opening your dashboard...
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="login"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="flex flex-col items-center text-center"
                  >
                    <span className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0f172a] text-white dark:bg-[#f4f4f5] dark:text-[#0b0b0d]">
                      <LogoMark tone="light" className="h-5 w-5" />
                    </span>

                    <h2 className="text-[20px] font-bold tracking-[-0.02em] text-[#0f172a] dark:text-[#f5f5f6]">
                      {greeting}
                    </h2>
                    <p className="mt-1.5 text-[13.5px] text-[#475569] dark:text-[#a3a3ab]">
                      {isReturning
                        ? "Sign in to pick up where you left off."
                        : "Sign in with Google to get started."}
                    </p>

                    <button
                      type="button"
                      onClick={handleLogin}
                      disabled={loading}
                      className="mt-6 flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-slate-900/12 bg-white px-5 text-[14px] font-semibold text-[#0f172a] shadow-sm transition-all hover:bg-slate-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:bg-white/[0.06] dark:text-[#f5f5f6] dark:hover:bg-white/12"
                    >
                      {loading ? (
                        <svg className="h-4 w-4 animate-spin text-current" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                      ) : (
                        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
                          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                        </svg>
                      )}
                      {loading ? "Signing in..." : "Continue with Google"}
                    </button>

                    {error && (
                      <p role="alert" className="mt-3.5 text-[12.5px] font-medium text-rose-500">
                        {error}
                      </p>
                    )}

                    <p className="mt-5 text-[11.5px] text-slate-400 dark:text-zinc-500">
                      By signing in, you agree to our Terms of Service.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
