import { NextRequest } from "next/server";
import { verifySession } from "@/lib/services/auth.service";
import { adminDb } from "@/lib/firebase/admin";
import { runFirestore } from "@/lib/firebase/resilience";
import { registerFeatureLifecycle } from "@/lib/resilience";
import { getProjectById } from "@/lib/services/project.service";
import { success, error } from "@/lib/utils/response";
import { createTemplateSchema, updateTemplateSchema } from "@/lib/validators/template";
import { checkEndpointRateLimit } from "@/lib/utils/rate-limit";
import { logger } from "@/lib/utils/logger";
import { recordApiError, recordApiLatency } from "@/lib/utils/telemetry";
import type { LayoutTemplate } from "@/types/template";
import { logAuditEvent } from "@/lib/services/audit.service";

const templatesLifecycle = registerFeatureLifecycle("templates", "firestore");

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await verifySession();
    if (!user) return error("Unauthorized", 401);

    const { id } = await params;

    const project = await getProjectById(id);
    if (!project || project.ownerId !== user.uid) {
      return error("Project not found", 404);
    }

    const rawLimit = req.nextUrl.searchParams.get("limit");
    const limit = Math.min(100, Math.max(1, parseInt(rawLimit || "50", 10) || 50));

    const templatesSnap = await runFirestore("templates:list", () =>
      adminDb
        .collection("projects")
        .doc(id)
        .collection("templates")
        .orderBy("createdAt", "desc")
        .limit(limit)
        .get()
    );

    const templates: LayoutTemplate[] = templatesSnap.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as Omit<LayoutTemplate, "id">),
    }));

    templatesLifecycle.markReady("healthy");
    return success({ templates });
  } catch (err) {
    templatesLifecycle.markDegraded("list_failed", err);
    recordApiError("/api/v1/projects/[id]/templates", err);
    logger.error("templates.list_failed", { error: err instanceof Error ? err.message : String(err) });
    return error("Failed to load templates", 500);
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const startedAt = performance.now();
  const user = await verifySession();
  if (!user) return error("Unauthorized", 401);

  const rl = await checkEndpointRateLimit(user.uid, "templates:write", 30, 60);
  if (!rl.allowed) {
    const res = error("Too many template updates. Please slow down.", 429);
    res.headers.set("Retry-After", String(rl.retryAfter));
    return res;
  }

  const { id } = await params;

  const project = await getProjectById(id);
  if (!project || project.ownerId !== user.uid) {
    return error("Project not found", 404);
  }

  try {
    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return error("Invalid JSON payload", 400);
    }

    const parsed = createTemplateSchema.safeParse(rawBody);
    if (!parsed.success) {
      return error(parsed.error.issues[0]?.message || "Missing required fields", 400);
    }
    const { name, description, html, css, preview } = parsed.data;

    const now = Date.now();
    const templateData: Omit<LayoutTemplate, "id"> = {
      name,
      description: description || "",
      type: "custom",
      preview: preview || "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      html,
      css,
      createdAt: now,
      updatedAt: now,
      userId: user.uid,
    };

    const docRef = await adminDb
      .collection("projects")
      .doc(id)
      .collection("templates")
      .add(templateData);

    // Log audit event
    logAuditEvent({
      projectId: id,
      action: "template_create",
      userId: user.uid,
      userEmail: user.email || "",
      metadata: { templateId: docRef.id, templateName: name },
    });

    recordApiLatency("/api/v1/projects/[id]/templates", performance.now() - startedAt, 201);
    return success({ template: { id: docRef.id, ...templateData } }, 201);
  } catch (err) {
    recordApiError("/api/v1/projects/[id]/templates", err);
    recordApiLatency("/api/v1/projects/[id]/templates", performance.now() - startedAt, 500);
    logger.error("templates.create_failed", { error: err instanceof Error ? err.message : String(err) });
    return error("Failed to create template", 500);
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await verifySession();
  if (!user) return error("Unauthorized", 401);

  const rl = await checkEndpointRateLimit(user.uid, "templates:write", 30, 60);
  if (!rl.allowed) {
    const res = error("Too many template updates. Please slow down.", 429);
    res.headers.set("Retry-After", String(rl.retryAfter));
    return res;
  }

  const { id } = await params;

  const project = await getProjectById(id);
  if (!project || project.ownerId !== user.uid) {
    return error("Project not found", 404);
  }

  try {
    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return error("Invalid JSON payload", 400);
    }

    const parsed = updateTemplateSchema.safeParse(rawBody);
    if (!parsed.success) {
      return error(parsed.error.issues[0]?.message || "Missing required fields", 400);
    }
    const { id: templateId, name, description, html, css, preview } = parsed.data;

    const templateRef = adminDb
      .collection("projects")
      .doc(id)
      .collection("templates")
      .doc(templateId);

    const templateDoc = await templateRef.get();
    if (!templateDoc.exists) {
      return error("Template not found", 404);
    }

    const updateData = {
      name,
      description: description || "",
      html,
      css,
      preview: preview || templateDoc.data()?.preview,
      updatedAt: Date.now(),
    };

    await templateRef.update(updateData);

    // Log audit event
    logAuditEvent({
      projectId: id,
      action: "template_update",
      userId: user.uid,
      userEmail: user.email || "",
      metadata: { templateId, templateName: name },
    });

    return success({ template: { id: templateId, ...templateDoc.data(), ...updateData } });
  } catch (err) {
    logger.error("templates.update_failed", { error: err instanceof Error ? err.message : String(err) });
    return error("Failed to update template", 500);
  }
}
