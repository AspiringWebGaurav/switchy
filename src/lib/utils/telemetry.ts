/**
 * Lightweight, zero-burn in-memory API telemetry & error tracker.
 * Tracks rolling p50/p95 latencies and error counts per route, surfaced on
 * `/api/v1/health` without requiring external paid APM bloat.
 * Also supports optional server-side forwarding when `ERROR_WEBHOOK_URL` is set.
 */

const MAX_SAMPLES_PER_ROUTE = 100;

interface RouteMetric {
  count: number;
  errors: number;
  samples: number[];
  lastErrorAt: number | null;
  lastErrorMessage: string | null;
}

const metrics = new Map<string, RouteMetric>();

function getOrCreate(route: string): RouteMetric {
  let m = metrics.get(route);
  if (!m) {
    m = { count: 0, errors: 0, samples: [], lastErrorAt: null, lastErrorMessage: null };
    metrics.set(route, m);
  }
  return m;
}

function percentile(values: number[], p: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return Math.round(sorted[idx] * 10) / 10;
}

export function recordApiLatency(route: string, durationMs: number, status: number): void {
  const m = getOrCreate(route);
  m.count += 1;
  m.samples.push(Math.max(0, durationMs));
  if (m.samples.length > MAX_SAMPLES_PER_ROUTE) {
    m.samples.shift();
  }
  if (status >= 500) {
    m.errors += 1;
    m.lastErrorAt = Date.now();
  }
}

export function recordApiError(route: string, err: unknown): void {
  const m = getOrCreate(route);
  m.errors += 1;
  m.lastErrorAt = Date.now();
  const message = err instanceof Error ? err.message.slice(0, 200) : String(err).slice(0, 200);
  m.lastErrorMessage = message;

  const webhookUrl = process.env.ERROR_WEBHOOK_URL;
  if (webhookUrl) {
    // Fire-and-forget alert forwarding when explicitly configured (zero burn otherwise)
    fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service: "switchy-design-studio",
        route,
        error: message,
        ts: new Date().toISOString(),
      }),
      signal: AbortSignal.timeout(3000),
    }).catch(() => {});
  }
}

/**
 * Extracts a client IP safely from standard proxy headers.
 */
export function getRequestIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

export interface TelemetrySnapshot {
  totalRequests: number;
  totalErrors: number;
  routes: Record<
    string,
    {
      count: number;
      errors: number;
      p50Ms: number;
      p95Ms: number;
      lastErrorAt: number | null;
    }
  >;
}

export function getTelemetrySnapshot(): TelemetrySnapshot {
  let totalRequests = 0;
  let totalErrors = 0;
  const routes: TelemetrySnapshot["routes"] = {};

  for (const [route, m] of metrics.entries()) {
    totalRequests += m.count;
    totalErrors += m.errors;
    routes[route] = {
      count: m.count,
      errors: m.errors,
      p50Ms: percentile(m.samples, 50),
      p95Ms: percentile(m.samples, 95),
      lastErrorAt: m.lastErrorAt,
    };
  }

  return { totalRequests, totalErrors, routes };
}

export function resetTelemetry(): void {
  metrics.clear();
}
