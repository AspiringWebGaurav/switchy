type LogLevel = "info" | "warn" | "error";

const REDACTED_KEYS = new Set([
  "privatekey",
  "private_key",
  "firebase_private_key",
  "token",
  "idtoken",
  "id_token",
  "cookie",
  "set-cookie",
  "authorization",
  "password",
  "secret",
  "publickey",
  "public_key",
  "backup_encryption_key",
  "upstash_redis_rest_token",
]);

function redact(value: unknown, depth = 0): unknown {
  if (depth > 4) return "[max-depth]";
  if (value === null || value === undefined) return value;
  if (typeof value === "string") {
    return value.length > 500 ? `${value.slice(0, 500)}…` : value;
  }
  if (typeof value !== "object") return value;
  if (Array.isArray(value)) {
    return value.slice(0, 20).map((item) => redact(item, depth + 1));
  }

  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    if (REDACTED_KEYS.has(key.toLowerCase())) {
      out[key] = "[REDACTED]";
    } else {
      out[key] = redact(val, depth + 1);
    }
  }
  return out;
}

function emit(level: LogLevel, event: string, meta?: Record<string, unknown>): void {
  const entry = {
    level,
    event,
    ts: new Date().toISOString(),
    ...(meta ? { meta: redact(meta) } : {}),
  };

  const line = JSON.stringify(entry);
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

export const logger = {
  info: (event: string, meta?: Record<string, unknown>) => emit("info", event, meta),
  warn: (event: string, meta?: Record<string, unknown>) => emit("warn", event, meta),
  error: (event: string, meta?: Record<string, unknown>) => emit("error", event, meta),
};
