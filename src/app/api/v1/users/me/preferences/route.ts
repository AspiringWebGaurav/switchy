import { NextRequest } from "next/server";
import { verifySession } from "@/lib/services/auth.service";
import { getUserPreferences, updateUserPreferences } from "@/lib/services/user.service";
import { updatePreferencesSchema } from "@/lib/validators/user";
import { checkEndpointRateLimit } from "@/lib/utils/rate-limit";
import { logger } from "@/lib/utils/logger";
import { recordApiError, recordApiLatency } from "@/lib/utils/telemetry";
import { success, error } from "@/lib/utils/response";

export async function GET() {
  const startedAt = performance.now();
  try {
    const user = await verifySession();
    if (!user) return error("Unauthorized", 401);

    const preferences = await getUserPreferences(user.uid);
    recordApiLatency("/api/v1/users/me/preferences", performance.now() - startedAt, 200);
    return success(preferences);
  } catch (err) {
    recordApiError("/api/v1/users/me/preferences", err);
    recordApiLatency("/api/v1/users/me/preferences", performance.now() - startedAt, 500);
    logger.error("preferences.get_failed", { error: err instanceof Error ? err.message : String(err) });
    return error("Failed to get preferences", 500);
  }
}

export async function PATCH(request: NextRequest) {
  const startedAt = performance.now();
  try {
    const user = await verifySession();
    if (!user) return error("Unauthorized", 401);

    const rl = await checkEndpointRateLimit(user.uid, "users:preferences", 30, 60);
    if (!rl.allowed) {
      const res = error("Too many requests. Please slow down.", 429);
      res.headers.set("Retry-After", String(rl.retryAfter));
      return res;
    }

    const body = await request.json();
    const parsed = updatePreferencesSchema.safeParse(body);

    if (!parsed.success) {
      return error(parsed.error.issues[0].message, 400);
    }

    const updated = await updateUserPreferences(user.uid, parsed.data);
    recordApiLatency("/api/v1/users/me/preferences", performance.now() - startedAt, 200);
    return success(updated);
  } catch (err) {
    recordApiError("/api/v1/users/me/preferences", err);
    recordApiLatency("/api/v1/users/me/preferences", performance.now() - startedAt, 500);
    logger.error("preferences.update_failed", { error: err instanceof Error ? err.message : String(err) });
    return error("Failed to update preferences", 500);
  }
}
