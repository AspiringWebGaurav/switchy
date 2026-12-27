import { Redis } from "@upstash/redis";
import {
  getCircuitBreaker,
  registerFeatureLifecycle,
  withFailsafe,
} from "@/lib/resilience";
import {
  CIRCUIT_FAILURE_THRESHOLD,
  CIRCUIT_HALF_OPEN_SUCCESSES,
  CIRCUIT_RESET_TIMEOUT_MS,
  REDIS_TIMEOUT_MS,
} from "@/config/constants";

let redis: Redis | null = null;
let warnedMissingEnv = false;

const redisLifecycle = registerFeatureLifecycle("redis", "redis");

function ensureRedisBreaker() {
  return getCircuitBreaker("redis", {
    failureThreshold: CIRCUIT_FAILURE_THRESHOLD,
    resetTimeoutMs: CIRCUIT_RESET_TIMEOUT_MS,
    halfOpenSuccessThreshold: CIRCUIT_HALF_OPEN_SUCCESSES,
    onStateChange: (_from, to) => {
      if (to === "OPEN") redisLifecycle.markDegraded("circuit_open");
      else if (to === "HALF_OPEN") redisLifecycle.markInitializing("circuit_probe");
      else if (to === "CLOSED") redisLifecycle.markReady("circuit_closed");
    },
  });
}

export function isRedisConfigured(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  );
}

function getRedis(): Redis | null {
  if (redis) return redis;

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    redisLifecycle.markDegraded("missing_env");
    if (!warnedMissingEnv && process.env.NODE_ENV === "development") {
      warnedMissingEnv = true;
      console.warn(
        "[Redis] UPSTASH_REDIS_REST_URL/TOKEN not set — running without cache."
      );
    }
    return null;
  }

  ensureRedisBreaker();
  redisLifecycle.markInitializing("connecting");
  redis = new Redis({ url, token });
  redisLifecycle.markReady("configured");
  return redis;
}

export async function redisGet<T>(key: string): Promise<T | null> {
  const client = getRedis();
  if (!client) return null;

  const result = await withFailsafe<T | null>(
    () => client.get<T>(key),
    {
      name: "redis:get",
      timeoutMs: REDIS_TIMEOUT_MS,
      circuit: "redis",
      fallback: null,
      onFallback: (err, reason) => {
        if (reason !== "circuit") {
          console.warn(`[Redis] GET degraded (${reason}):`, err);
        }
      },
    }
  );
  return result.value;
}

export async function redisSet(
  key: string,
  value: unknown,
  ttlSeconds: number
): Promise<boolean> {
  const client = getRedis();
  if (!client) return false;

  const result = await withFailsafe<boolean>(
    async () => {
      await client.set(key, value, { ex: ttlSeconds });
      return true;
    },
    {
      name: "redis:set",
      timeoutMs: REDIS_TIMEOUT_MS,
      circuit: "redis",
      fallback: false,
      onFallback: (err, reason) => {
        if (reason !== "circuit") {
          console.warn(`[Redis] SET degraded (${reason}):`, err);
        }
      },
    }
  );
  return result.value;
}

export async function redisDel(key: string): Promise<boolean> {
  const client = getRedis();
  if (!client) return false;

  const result = await withFailsafe<boolean>(
    async () => {
      await client.del(key);
      return true;
    },
    {
      name: "redis:del",
      timeoutMs: REDIS_TIMEOUT_MS,
      circuit: "redis",
      fallback: false,
      onFallback: (err, reason) => {
        if (reason !== "circuit") {
          console.warn(`[Redis] DEL degraded (${reason}):`, err);
        }
      },
    }
  );
  return result.value;
}

export async function redisIncr(
  key: string,
  ttlSeconds: number
): Promise<number | null> {
  const client = getRedis();
  if (!client) return null;

  const result = await withFailsafe<number | null>(
    async () => {
      const count = await client.incr(key);
      if (count === 1) {
        // Best-effort TTL; never fail the increment if expire hiccups
        client.expire(key, ttlSeconds).catch(() => {});
      }
      return count;
    },
    {
      name: "redis:incr",
      timeoutMs: REDIS_TIMEOUT_MS,
      circuit: "redis",
      fallback: null,
      onFallback: (err, reason) => {
        if (reason !== "circuit") {
          console.warn(`[Redis] INCR degraded (${reason}):`, err);
        }
      },
    }
  );
  return result.value;
}
