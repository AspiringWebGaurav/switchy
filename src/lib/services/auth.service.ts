import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { runFirebaseAuth, runFirestore } from "@/lib/firebase/resilience";
import { registerFeatureLifecycle } from "@/lib/resilience";
import { SESSION_COOKIE_NAME, SESSION_MAX_AGE } from "@/config/constants";
import { cookies } from "next/headers";
import { getUserById } from "@/lib/services/user.service";
import { redisDel } from "@/lib/redis/client";
import type { User } from "@/types/user";

const authLifecycle = registerFeatureLifecycle("auth", "firebase-auth");

export async function createSessionCookie(idToken: string): Promise<string> {
  const expiresIn = SESSION_MAX_AGE * 1000; // milliseconds
  const sessionCookie = await runFirebaseAuth("auth:createSessionCookie", () =>
    adminAuth.createSessionCookie(idToken, { expiresIn })
  );
  authLifecycle.markReady("session_created");
  return sessionCookie;
}

export async function verifySession(): Promise<User | null> {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (!sessionCookie) return null;

    const decoded = await runFirebaseAuth("auth:verifySessionCookie", () =>
      adminAuth.verifySessionCookie(sessionCookie, true)
    );
    const user = await getUserById(decoded.uid);
    authLifecycle.markReady("session_verified");
    return user;
  } catch (err) {
    authLifecycle.markDegraded("session_verify_failed", err);
    return null;
  }
}

export async function revokeSession(): Promise<void> {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!sessionCookie) return;

    const decoded = await runFirebaseAuth("auth:verifyForRevoke", () =>
      adminAuth.verifySessionCookie(sessionCookie, false)
    );
    await runFirebaseAuth("auth:revokeRefreshTokens", () =>
      adminAuth.revokeRefreshTokens(decoded.uid)
    );
  } catch {
    // Best-effort — cookie already invalid or user doesn't exist; proceed
  }
}

export async function upsertUser(decoded: {
  uid: string;
  name?: string;
  email?: string;
  picture?: string;
}): Promise<void> {
  const userRef = adminDb.collection("users").doc(decoded.uid);
  const now = Date.now();

  await runFirestore("auth:upsertUser:set", () =>
    userRef.set(
      {
        uid: decoded.uid,
        name: decoded.name || "",
        email: decoded.email || "",
        avatar: decoded.picture || "",
        updatedAt: now,
      },
      { merge: true }
    )
  );

  const userDoc = await runFirestore("auth:upsertUser:get", () => userRef.get());
  if (!userDoc.data()?.createdAt) {
    await runFirestore("auth:upsertUser:createdAt", () =>
      userRef.update({ createdAt: now })
    );
  }

  // Invalidate cached user profile
  await redisDel(`user:${decoded.uid}`);
}
