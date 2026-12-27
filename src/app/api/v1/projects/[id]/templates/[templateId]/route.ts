import { NextRequest } from "next/server";
import { verifySession } from "@/lib/services/auth.service";
import { adminDb } from "@/lib/firebase/admin";
import { runFirestore } from "@/lib/firebase/resilience";
import { getProjectById } from "@/lib/services/project.service";
import { checkEndpointRateLimit } from "@/lib/utils/rate-limit";
import { logger } from "@/lib/utils/logger";
import { recordApiError } from "@/lib/utils/telemetry";
import { success, error } from "@/lib/utils/response";
import { logAuditEvent } from "@/lib/services/audit.service";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; templateId: string }> }
) {
  try {
    const user = await verifySession();
    if (!user) return error("Unauthorized", 401);

    const rl = await checkEndpointRateLimit(user.uid, "templates:delete", 30, 60);
    if (!rl.allowed) {
      const res = error("Too many requests. Please slow down.", 429);
      res.headers.set("Retry-After", String(rl.retryAfter));
      return res;
    }

    const { id, templateId } = await params;

    const project = await getProjectById(id);
    if (!project || project.ownerId !== user.uid) {
      return error("Project not found", 404);
    }

    const templateRef = adminDb
      .collection("projects")
      .doc(id)
      .collection("templates")
      .doc(templateId);

    const templateDoc = await runFirestore("templates:delete:get", () => templateRef.get());
    if (!templateDoc.exists) {
      return error("Template not found", 404);
    }

    const templateData = templateDoc.data();
    await runFirestore("templates:delete", () => templateRef.delete());

    // Log audit event
    logAuditEvent({
      projectId: id,
      action: "template_delete",
      userId: user.uid,
      userEmail: user.email || "",
      metadata: { templateId, templateName: templateData?.name },
    });

    return success({ deleted: true });
  } catch (err) {
    recordApiError("/api/v1/projects/[id]/templates/[templateId]", err);
    logger.error("templates.delete_failed", { error: err instanceof Error ? err.message : String(err) });
    return error("Failed to delete template", 500);
  }
}
