export class TimeoutError extends Error {
  readonly code = "ETIMEOUT" as const;
  readonly timeoutMs: number;
  readonly operation: string;

  constructor(operation: string, timeoutMs: number) {
    super(`Operation "${operation}" timed out after ${timeoutMs}ms`);
    this.name = "TimeoutError";
    this.operation = operation;
    this.timeoutMs = timeoutMs;
  }
}

export function isTimeoutError(err: unknown): err is TimeoutError {
  if (err instanceof TimeoutError) return true;
  if (err && typeof err === "object") {
    const record = err as { name?: string; code?: string };
    return record.name === "TimeoutError" || record.code === "ETIMEOUT" || record.name === "AbortError";
  }
  return false;
}

export interface WithTimeoutOptions {
  /** Label included in TimeoutError messages for diagnostics. */
  operation?: string;
  /** Optional external AbortSignal to link with the timeout controller. */
  signal?: AbortSignal;
}

/**
 * Wraps any Promise/async task with a deterministic timeout and optional
 * AbortSignal cancellation. Always clears its timer in `finally` to prevent leaks.
 */
export async function withTimeout<T>(
  fn: (signal: AbortSignal) => Promise<T>,
  timeoutMs: number,
  options: WithTimeoutOptions = {}
): Promise<T> {
  const operation = options.operation ?? "async_operation";
  const safeTimeoutMs = Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : 5000;
  const controller = new AbortController();

  let timer: ReturnType<typeof setTimeout> | null = null;
  let externalAbortHandler: (() => void) | null = null;

  if (options.signal) {
    if (options.signal.aborted) {
      throw new TimeoutError(operation, 0);
    }
    externalAbortHandler = () => controller.abort(options.signal?.reason);
    options.signal.addEventListener("abort", externalAbortHandler, { once: true });
  }

  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      const err = new TimeoutError(operation, safeTimeoutMs);
      controller.abort(err);
      reject(err);
    }, safeTimeoutMs);
  });

  try {
    return await Promise.race([fn(controller.signal), timeoutPromise]);
  } finally {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    if (options.signal && externalAbortHandler) {
      options.signal.removeEventListener("abort", externalAbortHandler);
    }
  }
}

/**
 * Helper to create a safe, browser-and-Node-compatible timeout signal.
 */
export function createTimeoutSignal(timeoutMs: number): {
  signal: AbortSignal;
  clear: () => void;
} {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort(new TimeoutError("signal_timeout", timeoutMs));
  }, timeoutMs);
  return {
    signal: controller.signal,
    clear: () => clearTimeout(timer),
  };
}
