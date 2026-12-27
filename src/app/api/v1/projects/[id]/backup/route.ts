import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/lib/services/auth.service";
import { getProjectById } from "@/lib/services/project.service";
import { exportProjectBackup } from "@/lib/backup/service";
import { checkEndpointRateLimit } from "@/lib/utils/rate-limit";
import { logger } from "@/lib/utils/logger";
import { error } from "@/lib/utils/response";

type RouteContext = { params: Promise<{ id: string }> };

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const user = await verifySession();
    if (!user) return error("Unauthorized", 401);

    const ip = getClientIp(request);
    const rl = await checkEndpointRateLimit(ip, "backup", 10, 60);
    if (!rl.allowed) {
      const res = error("Too many backup requests. Please wait before retrying.", 429);
      res.headers.set("Retry-After", String(rl.retryAfter));
      return res;
    }

    const { id } = await context.params;
    const project = await getProjectById(id);
    if (!project) return error("Project not found", 404);
    if (project.ownerId !== user.uid) return error("Forbidden", 403);

    const format = request.nextUrl.searchParams.get("format");
    const wantEncrypted = format === "encrypted";

    if (wantEncrypted && !process.env.BACKUP_ENCRYPTION_KEY) {
      return error(
        "Server encryption key (BACKUP_ENCRYPTION_KEY) is not configured. Export as plain JSON instead.",
        400
      );
    }

    const payload = await exportProjectBackup(id, { encrypt: wantEncrypted });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const safeName = project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || id;
    const ext = wantEncrypted ? "enc.json" : "json";
    const filename = `switchy-${safeName}-${stamp}.${ext}`;

    logger.info("backup.exported", {
      projectId: id,
      userId: user.uid,
      encrypted: wantEncrypted,
    });

    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
        "X-Backup-Checksum": payload.checksum,
        "X-Backup-Encrypted": String(wantEncrypted),
      },
    });
  } catch (err) {
    logger.error("backup.export_failed", { error: err instanceof Error ? err.message : String(err) });
    return error("Failed to export project backup", 500);
  }
}
