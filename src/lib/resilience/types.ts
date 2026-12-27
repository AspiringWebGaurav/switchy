export type CircuitState = "CLOSED" | "OPEN" | "HALF_OPEN";

export type LifecycleState =
  | "idle"
  | "initializing"
  | "ready"
  | "degraded"
  | "failed"
  | "disposing"
  | "disposed";

export interface CircuitBreakerOptions {
  /** Number of failures within the rolling window before opening the circuit. */
  failureThreshold?: number;
  /** Time in ms to stay OPEN before allowing a HALF_OPEN probe. */
  resetTimeoutMs?: number;
  /** Consecutive successes required in HALF_OPEN to close the circuit again. */
  halfOpenSuccessThreshold?: number;
  /** Rolling failure counting window in ms. */
  windowMs?: number;
  /** Optional predicate to decide if a thrown error should count as a circuit failure. */
  shouldTrip?: (error: unknown) => boolean;
  /** Called whenever circuit state transitions. */
  onStateChange?: (from: CircuitState, to: CircuitState, name: string) => void;
}

export interface CircuitBreakerSnapshot {
  name: string;
  state: CircuitState;
  failures: number;
  successes: number;
  consecutiveHalfOpenSuccesses: number;
  totalCalls: number;
  totalFailures: number;
  totalRejected: number;
  lastFailureAt: number | null;
  lastSuccessAt: number | null;
  openedAt: number | null;
  nextRetryAt: number | null;
  lastError: string | null;
}

export interface LifecycleTransition {
  from: LifecycleState;
  to: LifecycleState;
  reason?: string;
  timestamp: number;
}

export interface FeatureLifecycleSnapshot {
  name: string;
  state: LifecycleState;
  initializedAt: number | null;
  lastTransitionAt: number;
  lastError: string | null;
  circuitBreaker: string | null;
  history: LifecycleTransition[];
}

export interface FailsafeOptions<T> {
  /** Name used for logging and lifecycle tracking. */
  name: string;
  /** Timeout in ms for a single attempt. */
  timeoutMs: number;
  /** Circuit breaker instance or registry key. */
  circuit?: string;
  /** Number of retries after the first failed attempt (default 0). */
  retries?: number;
  /** Base delay in ms for bounded exponential backoff between retries. */
  retryDelayMs?: number;
  /** Fallback value or factory invoked when timeout, circuit-open, or error occurs. */
  fallback: T | ((error: unknown) => T | Promise<T>);
  /** Optional predicate: return false to skip fallback and rethrow. */
  shouldFallback?: (error: unknown) => boolean;
  /** Optional hook invoked when fallback is used. */
  onFallback?: (error: unknown, source: "timeout" | "circuit" | "error") => void;
}

export interface FailsafeResult<T> {
  ok: boolean;
  value: T;
  degraded: boolean;
  source: "primary" | "fallback";
  reason?: "timeout" | "circuit" | "error";
  error?: string;
  durationMs: number;
  circuitState?: CircuitState;
}
