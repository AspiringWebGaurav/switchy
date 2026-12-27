import { NextRequest } from "next/server";
import { verifySession } from "@/lib/services/auth.service";
import { getProjectById } from "@/lib/services/project.service";
import { getAuditLogs } from "@/lib/services/audit.service";
import { logger } from "@/lib/utils/logger";
import { recordApiError, recordApiLatency } from "@/lib/utils/telemetry";
import { success, error } from "@/lib/utils/response";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const startedAt = performance.now();
  try {
    const user = await verifySession();
    if (!user) return error("Unauthorized", 401);

    const { id } = await params;

    const project = await getProjectById(id);
    if (!project || project.ownerId !== user.uid) {
      return error("Project not found", 404);
    }

    const { searchParams } = new URL(req.url);
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "50", 10) || 50));
    const beforeRaw = searchParams.get("before");
    const before = beforeRaw ? parseInt(beforeRaw, 10) : undefined;

    const { logs, hasMore } = await getAuditLogs(id, {
      limit,
      before: before && Number.isFinite(before) ? before : undefined,
    });

    recordApiLatency("/api/v1/projects/[id]/audit", performance.now() - startedAt, 200);
    return success({ logs, hasMore });
  } catch (err) {
    recordApiError("/api/v1/projects/[id]/audit", err);
    recordApiLatency("/api/v1/projects/[id]/audit", performance.now() - startedAt, 500);
    logger.error("audit.get_logs_failed", { error: err instanceof Error ? err.message : String(err) });
    return error("Failed to get audit logs", 500);
  }
}
