import { createTimeoutSignal, isTimeoutError } from "./timeout";
import { getCircuitBreaker, isCircuitOpenError } from "./circuit-breaker";

export interface ResilientFetchOptions extends RequestInit {
  /** Request timeout in ms (default 8000ms). */
  timeoutMs?: number;
  /** Number of retries for idempotent GET/HEAD requests on transient errors. */
  retries?: number;
  /** Optional circuit breaker name (e.g., "api:projects"). */
  circuit?: string;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableMethod(method?: string): boolean {
  const normalized = (method ?? "GET").toUpperCase();
  return normalized === "GET" || normalized === "HEAD";
}

function isRetryableStatus(status: number): boolean {
  return status === 408 || status === 429 || (status >= 500 && status <= 504);
}

/**
 * Client- & server-safe `fetch()` wrapper with:
 * - Deterministic `AbortController` timeout
 * - Linked parent `signal` cancellation (clean unmount)
 * - Bounded retry for safe idempotent requests
 * - Optional circuit breaker protection
 */
export async function resilientFetch(
  input: RequestInfo | URL,
  options: ResilientFetchOptions = {}
): Promise<Response> {
  const {
    timeoutMs = 8000,
    retries = isRetryableMethod(options.method) ? 1 : 0,
    circuit,
    signal: parentSignal,
    ...init
  } = options;

  const breaker = circuit
    ? getCircuitBreaker(circuit, {
        failureThreshold: 3,
        resetTimeoutMs: 20_000,
        halfOpenSuccessThreshold: 1,
      })
    : null;

  const maxAttempts = Math.max(1, 1 + retries);
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    if (parentSignal?.aborted) {
      throw parentSignal.reason ?? new DOMException("Aborted", "AbortError");
    }

    const { signal: timeoutSignal, clear } = createTimeoutSignal(timeoutMs);
    const mergedController = new AbortController();

    const forwardAbort = (source: AbortSignal) => {
      if (!mergedController.signal.aborted) {
        mergedController.abort(source.reason);
      }
    };

    const onTimeout = () => forwardAbort(timeoutSignal);
    const onParent = () => {
      if (parentSignal) forwardAbort(parentSignal);
    };

    timeoutSignal.addEventListener("abort", onTimeout, { once: true });
    parentSignal?.addEventListener("abort", onParent, { once: true });

    try {
      const exec = async () => {
        const res = await fetch(input, {
          ...init,
          signal: mergedController.signal,
        });
        if (isRetryableStatus(res.status) && attempt < maxAttempts) {
          throw new Error(`Transient HTTP ${res.status}`);
        }
        return res;
      };

      return breaker ? await breaker.execute(exec) : await exec();
    } catch (err) {
      lastError = err;

      // Do not retry if caller unmounted or circuit opened
      if (parentSignal?.aborted || isCircuitOpenError(err)) {
        throw err;
      }

      if (attempt < maxAttempts && (isTimeoutError(err) || err instanceof Error)) {
        await sleep(Math.min(800, 150 * 2 ** (attempt - 1)));
        continue;
      }
      throw err;
    } finally {
      clear();
      timeoutSignal.removeEventListener("abort", onTimeout);
      parentSignal?.removeEventListener("abort", onParent);
    }
  }

  throw lastError;
}
