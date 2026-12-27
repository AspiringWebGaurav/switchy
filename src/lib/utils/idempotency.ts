import { NextRequest, NextResponse } from "next/server";
import { redisGet, redisSet } from "@/lib/redis/client";
import { logger } from "@/lib/utils/logger";

const IDEMPOTENCY_TTL_SECONDS = 60 * 10; // 10 minutes
const MAX_KEY_LENGTH = 128;

export interface CachedIdempotentResponse {
  status: number;
  body: unknown;
}

/**
 * Normalizes an incoming `Idempotency-Key` header (returns null if absent/invalid).
 */
export function readIdempotencyKey(request: NextRequest, scope: string): string | null {
  const raw = request.headers.get("idempotency-key")?.trim();
  if (!raw || raw.length > MAX_KEY_LENGTH) return null;
  if (!/^[a-zA-Z0-9._:-]+$/.test(raw)) return null;
  return `idemp:${scope}:${raw}`;
}

/**
 * Returns a cached `NextResponse` if the idempotency key was already processed.
 */
export async function getIdempotentResponse(
  cacheKey: string | null
): Promise<NextResponse | null> {
  if (!cacheKey) return null;
  const cached = await redisGet<CachedIdempotentResponse>(cacheKey);
  if (!cached) return null;
  logger.info("idempotency.cache_hit", { key: cacheKey });
  const res = NextResponse.json(cached.body, { status: cached.status });
  res.headers.set("X-Idempotent-Replay", "true");
  return res;
}

/**
 * Stores a mutation response payload in Redis for safe idempotent replays.
 */
export async function storeIdempotentResponse(
  cacheKey: string | null,
  status: number,
  body: unknown
): Promise<void> {
  if (!cacheKey || status >= 500) return;
  await redisSet(cacheKey, { status, body }, IDEMPOTENCY_TTL_SECONDS);
}
