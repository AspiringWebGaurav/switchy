import { adminDb } from "@/lib/firebase/admin";
import { runFirestore, runFirestoreSafe } from "@/lib/firebase/resilience";
import { registerFeatureLifecycle } from "@/lib/resilience";
import { redisDel, redisGet, redisSet } from "@/lib/redis/client";
import type { User, UserPreferences } from "@/types/user";

const usersLifecycle = registerFeatureLifecycle("users", "firestore");
const getUsersRef = () => adminDb.collection("users");

export async function getUserById(uid: string): Promise<User | null> {
  const cacheKey = `user:${uid}`;
  const cached = await redisGet<User>(cacheKey);
  if (cached) {
    usersLifecycle.markReady("cache_hit");
    return cached;
  }

  const res = await runFirestoreSafe<User | null>(
    "users:getById",
    async () => {
      const doc = await getUsersRef().doc(uid).get();
      if (!doc.exists) return null;
      return doc.data() as User;
    },
    null
  );

  if (res.ok && res.value) {
    await redisSet(cacheKey, res.value, 120); // 2-minute TTL
    usersLifecycle.markReady("healthy");
  } else if (!res.ok) {
    usersLifecycle.markDegraded("read_failed", res.error);
  }
  return res.value;
}

export async function getUserPreferences(uid: string): Promise<UserPreferences> {
  const user = await getUserById(uid);
  return user?.preferences || {};
}

export async function updateUserPreferences(
  uid: string,
  preferences: Partial<UserPreferences>
): Promise<UserPreferences> {
  const userRef = getUsersRef().doc(uid);
  const userDoc = await runFirestore("users:getPrefs", () => userRef.get());

  // User doc should always exist (created via upsertUser on login), but we handle
  // missing docs gracefully to prevent 500 errors in edge cases (legacy users, testing, etc.)
  const currentPrefs = userDoc.exists ? ((userDoc.data() as User).preferences || {}) : {};
  const newPrefs: UserPreferences = {
    ...currentPrefs,
    ...preferences,
  };

  // Use set+merge so this works whether the user doc exists or not
  await runFirestore("users:setPrefs", () =>
    userRef.set(
      {
        preferences: newPrefs,
        updatedAt: Date.now(),
      },
      { merge: true }
    )
  );

  // Invalidate decision cache for all user's projects
  // (visibility settings affect all projects)
  const projectsSnapshot = await runFirestore("users:listProjectsForInvalidation", () =>
    adminDb.collection("projects").where("ownerId", "==", uid).get()
  );

  const invalidations = projectsSnapshot.docs.map((doc) =>
    redisDel(`decide:${doc.id}`)
  );
  invalidations.push(redisDel(`user:${uid}`));
  await Promise.all(invalidations);

  usersLifecycle.markReady("healthy");
  return newPrefs;
}
