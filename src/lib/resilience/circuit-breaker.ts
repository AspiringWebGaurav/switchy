import type {
  CircuitBreakerOptions,
  CircuitBreakerSnapshot,
  CircuitState,
} from "./types";

export class CircuitOpenError extends Error {
  readonly code = "ECIRCUITOPEN" as const;
  readonly breakerName: string;
  readonly nextRetryAt: number | null;

  constructor(breakerName: string, nextRetryAt: number | null) {
    super(`Circuit breaker "${breakerName}" is OPEN`);
    this.name = "CircuitOpenError";
    this.breakerName = breakerName;
    this.nextRetryAt = nextRetryAt;
  }
}

export function isCircuitOpenError(err: unknown): err is CircuitOpenError {
  if (err instanceof CircuitOpenError) return true;
  if (err && typeof err === "object") {
    return (err as { code?: string }).code === "ECIRCUITOPEN";
  }
  return false;
}

const DEFAULT_OPTIONS: Required<
  Pick<
    CircuitBreakerOptions,
    "failureThreshold" | "resetTimeoutMs" | "halfOpenSuccessThreshold" | "windowMs"
  >
> = {
  failureThreshold: 4,
  resetTimeoutMs: 30_000,
  halfOpenSuccessThreshold: 2,
  windowMs: 60_000,
};

/**
 * Lightweight, zero-dependency Circuit Breaker state machine:
 * CLOSED -> (failureThreshold reached in windowMs) -> OPEN
 * OPEN   -> (resetTimeoutMs elapsed)               -> HALF_OPEN
 * HALF_OPEN -> (halfOpenSuccessThreshold met)      -> CLOSED
 * HALF_OPEN -> (any failure)                       -> OPEN
 */
export class CircuitBreaker {
  readonly name: string;
  private readonly failureThreshold: number;
  private readonly resetTimeoutMs: number;
  private readonly halfOpenSuccessThreshold: number;
  private readonly windowMs: number;
  private readonly shouldTrip: (error: unknown) => boolean;
  private readonly onStateChange?: (
    from: CircuitState,
    to: CircuitState,
    name: string
  ) => void;

  private state: CircuitState = "CLOSED";
  private failureTimestamps: number[] = [];
  private consecutiveHalfOpenSuccesses = 0;
  private totalCalls = 0;
  private totalFailures = 0;
  private totalRejected = 0;
  private successes = 0;
  private lastFailureAt: number | null = null;
  private lastSuccessAt: number | null = null;
  private openedAt: number | null = null;
  private lastError: string | null = null;

  constructor(name: string, options: CircuitBreakerOptions = {}) {
    this.name = name;
    this.failureThreshold = options.failureThreshold ?? DEFAULT_OPTIONS.failureThreshold;
    this.resetTimeoutMs = options.resetTimeoutMs ?? DEFAULT_OPTIONS.resetTimeoutMs;
    this.halfOpenSuccessThreshold =
      options.halfOpenSuccessThreshold ?? DEFAULT_OPTIONS.halfOpenSuccessThreshold;
    this.windowMs = options.windowMs ?? DEFAULT_OPTIONS.windowMs;
    this.shouldTrip = options.shouldTrip ?? (() => true);
    this.onStateChange = options.onStateChange;
  }

  private transition(to: CircuitState): void {
    if (this.state === to) return;
    const from = this.state;
    this.state = to;

    if (to === "OPEN") {
      this.openedAt = Date.now();
      this.consecutiveHalfOpenSuccesses = 0;
    } else if (to === "CLOSED") {
      this.openedAt = null;
      this.failureTimestamps = [];
      this.consecutiveHalfOpenSuccesses = 0;
    } else if (to === "HALF_OPEN") {
      this.consecutiveHalfOpenSuccesses = 0;
    }

    try {
      this.onStateChange?.(from, to, this.name);
    } catch {
      // Never let a listener break the breaker state machine
    }
  }

  private pruneFailures(now: number): void {
    const cutoff = now - this.windowMs;
    this.failureTimestamps = this.failureTimestamps.filter((ts) => ts >= cutoff);
  }

  getState(): CircuitState {
    if (this.state === "OPEN" && this.openedAt !== null) {
      if (Date.now() - this.openedAt >= this.resetTimeoutMs) {
        this.transition("HALF_OPEN");
      }
    }
    return this.state;
  }

  canExecute(): boolean {
    const current = this.getState();
    return current !== "OPEN";
  }

  recordSuccess(): void {
    const now = Date.now();
    this.successes += 1;
    this.lastSuccessAt = now;

    if (this.state === "HALF_OPEN") {
      this.consecutiveHalfOpenSuccesses += 1;
      if (this.consecutiveHalfOpenSuccesses >= this.halfOpenSuccessThreshold) {
        this.transition("CLOSED");
      }
    } else if (this.state === "CLOSED") {
      this.pruneFailures(now);
    }
  }

  recordFailure(err: unknown): void {
    if (!this.shouldTrip(err)) return;

    const now = Date.now();
    this.totalFailures += 1;
    this.lastFailureAt = now;
    this.lastError = err instanceof Error ? err.message : String(err);

    if (this.state === "HALF_OPEN") {
      this.transition("OPEN");
      return;
    }

    this.pruneFailures(now);
    this.failureTimestamps.push(now);

    if (this.failureTimestamps.length >= this.failureThreshold) {
      this.transition("OPEN");
    }
  }

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    this.totalCalls += 1;
    const state = this.getState();

    if (state === "OPEN") {
      this.totalRejected += 1;
      const nextRetryAt =
        this.openedAt !== null ? this.openedAt + this.resetTimeoutMs : null;
      throw new CircuitOpenError(this.name, nextRetryAt);
    }

    try {
      const result = await fn();
      this.recordSuccess();
      return result;
    } catch (err) {
      this.recordFailure(err);
      throw err;
    }
  }

  reset(): void {
    this.transition("CLOSED");
    this.failureTimestamps = [];
    this.lastError = null;
  }

  getSnapshot(): CircuitBreakerSnapshot {
    const state = this.getState();
    this.pruneFailures(Date.now());
    return {
      name: this.name,
      state,
      failures: this.failureTimestamps.length,
      successes: this.successes,
      consecutiveHalfOpenSuccesses: this.consecutiveHalfOpenSuccesses,
      totalCalls: this.totalCalls,
      totalFailures: this.totalFailures,
      totalRejected: this.totalRejected,
      lastFailureAt: this.lastFailureAt,
      lastSuccessAt: this.lastSuccessAt,
      openedAt: this.openedAt,
      nextRetryAt:
        state === "OPEN" && this.openedAt !== null
          ? this.openedAt + this.resetTimeoutMs
          : null,
      lastError: this.lastError,
    };
  }
}

type GlobalWithBreakers = typeof globalThis & {
  __switchy_circuit_breakers__?: Map<string, CircuitBreaker>;
};

function getRegistry(): Map<string, CircuitBreaker> {
  const g = globalThis as GlobalWithBreakers;
  if (!g.__switchy_circuit_breakers__) {
    g.__switchy_circuit_breakers__ = new Map<string, CircuitBreaker>();
  }
  return g.__switchy_circuit_breakers__;
}

export function getCircuitBreaker(
  name: string,
  options: CircuitBreakerOptions = {}
): CircuitBreaker {
  const registry = getRegistry();
  let breaker = registry.get(name);
  if (!breaker) {
    breaker = new CircuitBreaker(name, options);
    registry.set(name, breaker);
  }
  return breaker;
}

export function getAllCircuitBreakerSnapshots(): CircuitBreakerSnapshot[] {
  return Array.from(getRegistry().values()).map((b) => b.getSnapshot());
}

export function resetAllCircuitBreakers(): void {
  for (const breaker of getRegistry().values()) {
    breaker.reset();
  }
}
