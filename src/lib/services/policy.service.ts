import { adminDb } from "@/lib/firebase/admin";
import { runFirestore } from "@/lib/firebase/resilience";
import { registerFeatureLifecycle } from "@/lib/resilience";
import { redisDel, redisSet } from "@/lib/redis/client";
import { getEventBus } from "@/lib/events/bus";
import type { ModeEvent, ResolvedVisibility } from "@/lib/events/bus";
import type { ModePolicy, ModeValue, ModeConfig } from "@/types/policy";
import { EVENT_STORE_TTL } from "@/config/constants";

const policiesLifecycle = registerFeatureLifecycle("policies", "firestore");

let _lastVersion = 0;
export function nextVersion(): number {
  const now = Date.now();
  _lastVersion = now > _lastVersion ? now : _lastVersion + 1;
  return _lastVersion;
}

export async function getModePolicy(
  projectId: string
): Promise<ModePolicy | null> {
  const doc = await runFirestore("policies:getMode", () =>
    adminDb
      .collection("projects")
      .doc(projectId)
      .collection("policies")
      .doc("mode")
      .get()
  );

  policiesLifecycle.markReady("healthy");
  if (!doc.exists) return null;
  return doc.data() as ModePolicy;
}

export async function updateModePolicy(
  projectId: string,
  uid: string,
  value: ModeValue,
  config?: Partial<ModeConfig>,
  visibility?: ResolvedVisibility
): Promise<ModePolicy> {
  const policyRef = adminDb
    .collection("projects")
    .doc(projectId)
    .collection("policies")
    .doc("mode");

  const existing = await runFirestore("policies:update:getExisting", () =>
    policyRef.get()
  );
  const existingData = existing.data() as ModePolicy | undefined;

  // Determine the config to use
  let activeConfig: ModeConfig;
  let customConfig = existingData?.customConfig;

  if (value === "custom") {
    // Switching TO custom mode
    if (config) {
      // Explicit config provided - use it and save as customConfig
      activeConfig = {
        message: config.message ?? null,
        buttonText: config.buttonText ?? null,
        redirectUrl: config.redirectUrl ?? null,
      };
      customConfig = activeConfig;
    } else if (existingData?.customConfig) {
      // No config provided - restore saved customConfig
      activeConfig = existingData.customConfig;
    } else if (existingData?.value === "custom" && existingData.config) {
      // Already on custom, keep current config
      activeConfig = existingData.config;
      customConfig = existingData.config;
    } else {
      // No saved custom config - use defaults
      activeConfig = { message: null, buttonText: null, redirectUrl: null };
    }
  } else {
    // Switching to non-custom mode - clear config (use defaults)
    activeConfig = { message: null, buttonText: null, redirectUrl: null };
    // Preserve customConfig for later restoration
    if (existingData?.value === "custom" && existingData.config) {
      customConfig = existingData.config;
    }
  }

  const updated: ModePolicy = {
    type: "mode",
    value,
    config: activeConfig,
    customConfig: customConfig ?? null, // Firestore doesn't accept undefined
    updatedAt: Date.now(),
    updatedBy: uid,
  };

  await runFirestore("policies:update:set", () => policyRef.set(updated));

  // Denormalize currentMode onto the project document to eliminate N+1 reads in GET /api/v1/projects
  await runFirestore("policies:update:projectMode", () =>
    adminDb.collection("projects").doc(projectId).set(
      { currentMode: value, updatedAt: updated.updatedAt },
      { merge: true }
    )
  ).catch(() => {});
  await redisDel(`project:${projectId}`);

  policiesLifecycle.markReady("healthy");

  // Invalidate decision cache
  const delOk = await redisDel(`decide:${projectId}`);
  if (!delOk) {
    console.warn(`[Policy] Redis DEL failed for decide:${projectId}`);
  }

  // Build structured event — include visibility so overlay clients don't need
  // a separate /decide call to learn the current domain/dev rules.
  const version = nextVersion();
  const event: ModeEvent = {
    projectId,
    mode: value,
    message: updated.config.message,
    buttonText: updated.config.buttonText,
    redirect: updated.config.redirectUrl,
    version,
    timestamp: version,
    visibility, // may be undefined if caller didn't resolve it — clients fall back to cached
  };

  // Instant in-process broadcast — critical real-time path, must not wait for Redis
  getEventBus().emit(`mode:${projectId}`, event);

  // Persist for SSE replay — non-critical, fire-and-forget after bus emit
  redisSet(`mode:event:${projectId}`, event, EVENT_STORE_TTL).catch((e) =>
    console.warn(`[Policy] Redis SET failed for mode:event:${projectId}:`, e)
  );

  return updated;
}
