"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { signInWithPopup } from "firebase/auth";
import { SignInPage } from "@/components/ui/sign-in-page";
import {
  getClientAuth,
  getGoogleProvider,
  isFirebaseClientConfigured,
} from "@/lib/firebase/client";
import { useLoading } from "@/components/shared/loading-provider";
import { notifyAuthChanged, useAuth } from "@/hooks/use-auth";

export default function LoginPage() {
  const router = useRouter();
  const { lockLoading, hideLoading } = useLoading();
  const { isAuthenticated, loading: authLoading, refreshSession } = useAuth();
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // If the user already has an active session, send them straight to the dashboard
  React.useEffect(() => {
    if (!authLoading && isAuthenticated && !busy) {
      router.replace("/dashboard");
    }
  }, [authLoading, isAuthenticated, busy, router]);

  const handleGoogleSignIn = async () => {
    setError(null);
    const clientAuth = getClientAuth();
    if (!clientAuth) {
      setError(
        "Firebase client SDK is not configured. Add your NEXT_PUBLIC_FIREBASE_* keys to .env.local."
      );
      return;
    }

    setBusy(true);
    let locked = false;
    try {
      const result = await signInWithPopup(clientAuth, getGoogleProvider());
      // Lock full-screen Switchy loader immediately after Google auth succeeds
      // and hold it continuously until the dashboard finishes loading projects.
      lockLoading("Opening dashboard...");
      locked = true;

      const idToken = await result.user.getIdToken();

      const res = await fetch("/api/v1/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });

      if (!res.ok) {
        const payload = await res.json().catch(() => null);
        throw new Error(payload?.error || "Failed to create session cookie.");
      }

      notifyAuthChanged(true);
      await refreshSession();

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      if (locked) hideLoading();
      setBusy(false);
      setError(
        err instanceof Error ? err.message : "Sign-in failed. Please try again."
      );
    }
  };

  return (
    <SignInPage
      onGoogleSignIn={handleGoogleSignIn}
      busy={busy}
      configured={isFirebaseClientConfigured}
      error={error}
      backHref="/"
      secondaryHref="/docs"
    />
  );
}
