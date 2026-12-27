import { NextRequest } from "next/server";
import { verifySession } from "@/lib/services/auth.service";
import {
  createProject,
  getProjectsByOwner,
} from "@/lib/services/project.service";
import { getModePolicy } from "@/lib/services/policy.service";
import { createProjectSchema } from "@/lib/validators/project";
import { checkEndpointRateLimit } from "@/lib/utils/rate-limit";
import {
  getIdempotentResponse,
  readIdempotencyKey,
  storeIdempotentResponse,
} from "@/lib/utils/idempotency";
import { logger } from "@/lib/utils/logger";
import { recordApiError, recordApiLatency } from "@/lib/utils/telemetry";
import { success, error } from "@/lib/utils/response";

export async function GET(request?: NextRequest) {
  const startedAt = performance.now();
  try {
    const user = await verifySession();
    if (!user) {
      recordApiLatency("/api/v1/projects", performance.now() - startedAt, 401);
      return error("Unauthorized", 401);
    }

    const rawLimit = request?.nextUrl?.searchParams.get("limit");
    const limit = Math.min(100, Math.max(1, parseInt(rawLimit || "50", 10) || 50));
    const projects = await getProjectsByOwner(user.uid, limit);

    // Use denormalized `currentMode` first to avoid N+1 Firestore reads;
    // fall back to `getModePolicy` only for legacy projects without it.
    const projectsWithMode = await Promise.all(
      projects.map(async (project) => {
        if (project.currentMode) {
          return {
            ...project,
            mode: project.currentMode,
          };
        }
        try {
          const policy = await getModePolicy(project.id);
          return {
            ...project,
            mode: policy?.value ?? "live",
          };
        } catch {
          return {
            ...project,
            mode: "live" as const,
          };
        }
      })
    );

    recordApiLatency("/api/v1/projects", performance.now() - startedAt, 200);
    return success(projectsWithMode);
  } catch (err) {
    recordApiError("/api/v1/projects", err);
    recordApiLatency("/api/v1/projects", performance.now() - startedAt, 500);
    logger.error("projects.list_failed", { error: err instanceof Error ? err.message : String(err) });
    return error("Failed to load projects", 500);
  }
}

export async function POST(request: NextRequest) {
  const startedAt = performance.now();
  const user = await verifySession();
  if (!user) return error("Unauthorized", 401);

  try {
    const rl = await checkEndpointRateLimit(user.uid, "projects:create", 20, 60);
    if (!rl.allowed) {
      const res = error("Too many project creation requests. Please wait a minute.", 429);
      res.headers.set("Retry-After", String(rl.retryAfter));
      return res;
    }

    const idempKey = readIdempotencyKey(request, `projects:create:${user.uid}`);
    const replay = await getIdempotentResponse(idempKey);
    if (replay) return replay;

    const body = await request.json();
    const parsed = createProjectSchema.safeParse(body);

    if (!parsed.success) {
      return error(parsed.error.issues[0].message, 400);
    }

    const project = await createProject(user.uid, parsed.data.name);
    const policy = await getModePolicy(project.id);
    const payload = { ...project, mode: policy?.value ?? "live" };

    await storeIdempotentResponse(idempKey, 201, { data: payload });
    recordApiLatency("/api/v1/projects", performance.now() - startedAt, 201);
    return success(payload, 201);
  } catch (err) {
    recordApiError("/api/v1/projects", err);
    recordApiLatency("/api/v1/projects", performance.now() - startedAt, 500);
    logger.error("projects.create_failed", { error: err instanceof Error ? err.message : String(err) });
    return error("Failed to create project", 500);
  }
}
