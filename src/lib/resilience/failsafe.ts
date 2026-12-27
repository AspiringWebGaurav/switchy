import { getCircuitBreaker, isCircuitOpenError } from "./circuit-breaker";
import { isTimeoutError, withTimeout } from "./timeout";
import type { FailsafeOptions, FailsafeResult } from "./types";

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function classifyError(err: unknown): "timeout" | "circuit" | "error" {
  if (isCircuitOpenError(err)) return "circuit";
  if (isTimeoutError(err)) return "timeout";
  return "error";
}

function formatError(err: unknown): string {
  if (err instanceof Error) return err.message;
  return String(err);
}

/**
 * Executes an async operation guarded by:
 * 1. Circuit breaker (optional, via `circuit` registry key)
 * 2. Deterministic timeout (`timeoutMs`)
 * 3. Bounded retry with exponential backoff (`retries`, `retryDelayMs`)
 * 4. Failsafe fallback value/factory (never throws unless `shouldFallback` returns false)
 */
export async function withFailsafe<T>(
  fn: (signal: AbortSignal) => Promise<T>,
  options: FailsafeOptions<T>
): Promise<FailsafeResult<T>> {
  const startedAt = Date.now();
  const maxAttempts = Math.max(1, 1 + (options.retries ?? 0));
  const retryDelayMs = options.retryDelayMs ?? 120;
  const breaker = options.circuit ? getCircuitBreaker(options.circuit) : null;

  let lastError: unknown = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const exec = () =>
        withTimeout(fn, options.timeoutMs, { operation: options.name });
      const value = breaker ? await breaker.execute(exec) : await exec();

      return {
        ok: true,
        value,
        degraded: false,
        source: "primary",
        durationMs: Date.now() - startedAt,
        circuitState: breaker?.getState(),
      };
    } catch (err) {
      lastError = err;

      // Never retry when circuit is already open
      if (isCircuitOpenError(err)) {
        break;
      }

      if (attempt < maxAttempts) {
        const backoff = Math.min(1000, retryDelayMs * 2 ** (attempt - 1));
        await delay(backoff);
      }
    }
  }

  if (options.shouldFallback && !options.shouldFallback(lastError)) {
    throw lastError;
  }

  const reason = classifyError(lastError);
  try {
    options.onFallback?.(lastError, reason);
  } catch {
    // Never let diagnostics break the fallback path
  }

  const fallbackValue =
    typeof options.fallback === "function"
      ? await (options.fallback as (error: unknown) => T | Promise<T>)(lastError)
      : options.fallback;

  return {
    ok: false,
    value: fallbackValue,
    degraded: true,
    source: "fallback",
    reason,
    error: formatError(lastError),
    durationMs: Date.now() - startedAt,
    circuitState: breaker?.getState(),
  };
}
