import { NextRequest } from "next/server";
import { verifySession } from "@/lib/services/auth.service";
import { getProjectById } from "@/lib/services/project.service";
import { restoreRequestSchema } from "@/lib/backup/schema";
import {
  previewProjectRestore,
  restoreProjectBackup,
} from "@/lib/backup/service";
import { checkEndpointRateLimit } from "@/lib/utils/rate-limit";
import {
  getIdempotentResponse,
  readIdempotencyKey,
  storeIdempotentResponse,
} from "@/lib/utils/idempotency";
import { logAuditEvent } from "@/lib/services/audit.service";
import { logger } from "@/lib/utils/logger";
import { recordApiError, recordApiLatency } from "@/lib/utils/telemetry";
import { error, success } from "@/lib/utils/response";

type RouteContext = { params: Promise<{ id: string }> };

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

export async function POST(request: NextRequest, context: RouteContext) {
  const startedAt = performance.now();
  try {
    const user = await verifySession();
    if (!user) return error("Unauthorized", 401);

    const ip = getClientIp(request);
    const rl = await checkEndpointRateLimit(ip, "restore", 8, 60);
    if (!rl.allowed) {
      const res = error("Too many restore requests. Please wait before retrying.", 429);
      res.headers.set("Retry-After", String(rl.retryAfter));
      return res;
    }

    const { id } = await context.params;
    const project = await getProjectById(id);
    if (!project) return error("Project not found", 404);
    if (project.ownerId !== user.uid) return error("Forbidden", 403);

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return error("Invalid JSON payload", 400);
    }

    const parsed = restoreRequestSchema.safeParse(body);
    if (!parsed.success) {
      return error(parsed.error.issues[0]?.message || "Invalid backup file format", 400);
    }

    const { action, mode, snapshot, includeAuditLogs } = parsed.data;

    if (action === "preview") {
      const { preview } = await previewProjectRestore(id, snapshot, mode, includeAuditLogs);
      return success({ preview });
    }

    const idempKey = readIdempotencyKey(request, `restore:${id}:${user.uid}`);
    const replay = await getIdempotentResponse(idempKey);
    if (replay) return replay;

    const result = await restoreProjectBackup(id, user.uid, snapshot, {
      mode,
      includeAuditLogs,
    });

    logAuditEvent({
      projectId: id,
      action: "settings_update",
      userId: user.uid,
      userEmail: user.email || "",
      ip,
      metadata: {
        operation: "backup_restore",
        mode,
        totalChanges: result.applied.totalChanges,
      },
    });

    logger.info("backup.restored", {
      projectId: id,
      userId: user.uid,
      mode,
      totalChanges: result.applied.totalChanges,
    });

    await storeIdempotentResponse(idempKey, 200, { data: result });
    recordApiLatency("/api/v1/projects/[id]/restore", performance.now() - startedAt, 200);
    return success(result);
  } catch (err) {
    recordApiError("/api/v1/projects/[id]/restore", err);
    recordApiLatency("/api/v1/projects/[id]/restore", performance.now() - startedAt, 500);
    const message = err instanceof Error ? err.message : "Failed to restore project backup";
    logger.error("backup.restore_failed", { error: message });
    if (
      message.includes("checksum") ||
      message.includes("BACKUP_ENCRYPTION_KEY") ||
      message.includes("Unsupported state") ||
      message.includes("none match project")
    ) {
      return error(message, 400);
    }
    return error("Failed to restore project backup", 500);
  }
}
