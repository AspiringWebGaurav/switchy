import { NextRequest } from "next/server";
import { verifySession } from "@/lib/services/auth.service";
import { getProjectById } from "@/lib/services/project.service";
import { getPresets, createPreset } from "@/lib/services/preset.service";
import { checkEndpointRateLimit } from "@/lib/utils/rate-limit";
import { logger } from "@/lib/utils/logger";
import { recordApiError, recordApiLatency } from "@/lib/utils/telemetry";
import { success, error } from "@/lib/utils/response";
import { z } from "zod";

type RouteContext = { params: Promise<{ id: string }> };

const createPresetSchema = z.object({
  name: z.string().min(1).max(50),
  config: z.object({
    message: z.string().nullable(),
    buttonText: z.string().nullable(),
    redirectUrl: z.string().nullable(),
  }),
});

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const user = await verifySession();
    if (!user) return error("Unauthorized", 401);

    const { id } = await context.params;
    const project = await getProjectById(id);

    if (!project) return error("Project not found", 404);
    if (project.ownerId !== user.uid) return error("Forbidden", 403);

    const rawLimit = request.nextUrl.searchParams.get("limit");
    const limit = Math.min(100, Math.max(1, parseInt(rawLimit || "50", 10) || 50));
    const presets = await getPresets(id, limit);
    return success(presets);
  } catch (err) {
    recordApiError("/api/v1/projects/[id]/presets", err);
    logger.error("presets.get_failed", { error: err instanceof Error ? err.message : String(err) });
    return error("Failed to get presets", 500);
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  const startedAt = performance.now();
  try {
    const user = await verifySession();
    if (!user) return error("Unauthorized", 401);

    const rl = await checkEndpointRateLimit(user.uid, "presets:create", 30, 60);
    if (!rl.allowed) {
      const res = error("Too many requests. Please slow down.", 429);
      res.headers.set("Retry-After", String(rl.retryAfter));
      return res;
    }

    const { id } = await context.params;
    const project = await getProjectById(id);

    if (!project) return error("Project not found", 404);
    if (project.ownerId !== user.uid) return error("Forbidden", 403);

    const body = await request.json();
    const parsed = createPresetSchema.safeParse(body);

    if (!parsed.success) {
      return error(parsed.error.issues[0].message, 400);
    }

    const preset = await createPreset(id, parsed.data.name, parsed.data.config);
    recordApiLatency("/api/v1/projects/[id]/presets", performance.now() - startedAt, 201);
    return success(preset, 201);
  } catch (err) {
    recordApiError("/api/v1/projects/[id]/presets", err);
    recordApiLatency("/api/v1/projects/[id]/presets", performance.now() - startedAt, 500);
    logger.error("presets.create_failed", { error: err instanceof Error ? err.message : String(err) });
    return error("Failed to create preset", 500);
  }
}
