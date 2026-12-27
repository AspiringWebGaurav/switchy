import { redisIncr } from "@/lib/redis/client";
import { RATE_LIMIT_MAX, RATE_LIMIT_WINDOW } from "@/config/constants";
import { registerFeatureLifecycle } from "@/lib/resilience";

const rateLimitLifecycle = registerFeatureLifecycle("rate-limit", "redis");

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfter: number;
  degraded?: boolean;
}

export function extractClientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

export async function checkEndpointRateLimit(
  ip: string,
  scope: string,
  maxRequests: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const safeScope = scope.replace(/[^a-zA-Z0-9:_-]/g, "_");
  const key = `rate:${safeScope}:${ip}`;
  const count = await redisIncr(key, windowSeconds);

  // If Redis is down, timed out, or circuit is open: fail open cleanly
  if (count === null) {
    rateLimitLifecycle.markDegraded("redis_unavailable_fail_open");
    return {
      allowed: true,
      remaining: maxRequests,
      retryAfter: 0,
      degraded: true,
    };
  }

  rateLimitLifecycle.markReady("enforcing");
  const allowed = count <= maxRequests;
  return {
    allowed,
    remaining: Math.max(0, maxRequests - count),
    retryAfter: allowed ? 0 : windowSeconds,
  };
}

export async function checkRateLimit(
  ip: string,
  projectId: string
): Promise<RateLimitResult> {
  return checkEndpointRateLimit(ip, `decide:${projectId}`, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW);
}
