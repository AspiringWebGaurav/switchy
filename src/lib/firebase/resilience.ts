import {
  getCircuitBreaker,
  registerFeatureLifecycle,
  withFailsafe,
  withTimeout,
  type FailsafeResult,
} from "@/lib/resilience";
import {
  AUTH_TIMEOUT_MS,
  CIRCUIT_FAILURE_THRESHOLD,
  CIRCUIT_HALF_OPEN_SUCCESSES,
  CIRCUIT_RESET_TIMEOUT_MS,
  FIRESTORE_TIMEOUT_MS,
} from "@/config/constants";

export const firestoreLifecycle = registerFeatureLifecycle("firestore", "firestore");
export const firebaseAuthLifecycle = registerFeatureLifecycle("firebase-auth", "firebase-auth");

function ensureFirestoreBreaker() {
  return getCircuitBreaker("firestore", {
    failureThreshold: CIRCUIT_FAILURE_THRESHOLD,
    resetTimeoutMs: CIRCUIT_RESET_TIMEOUT_MS,
    halfOpenSuccessThreshold: CIRCUIT_HALF_OPEN_SUCCESSES,
    onStateChange: (_from, to) => {
      if (to === "OPEN") firestoreLifecycle.markDegraded("circuit_open");
      else if (to === "HALF_OPEN") firestoreLifecycle.markInitializing("circuit_probe");
      else if (to === "CLOSED") firestoreLifecycle.markReady("circuit_closed");
    },
  });
}

function ensureAuthBreaker() {
  return getCircuitBreaker("firebase-auth", {
    failureThreshold: CIRCUIT_FAILURE_THRESHOLD,
    resetTimeoutMs: CIRCUIT_RESET_TIMEOUT_MS,
    halfOpenSuccessThreshold: CIRCUIT_HALF_OPEN_SUCCESSES,
    onStateChange: (_from, to) => {
      if (to === "OPEN") firebaseAuthLifecycle.markDegraded("circuit_open");
      else if (to === "HALF_OPEN") firebaseAuthLifecycle.markInitializing("circuit_probe");
      else if (to === "CLOSED") firebaseAuthLifecycle.markReady("circuit_closed");
    },
  });
}

/**
 * Guard a Firestore operation with timeout + circuit breaker (throws on error).
 */
export async function runFirestore<T>(
  operation: string,
  fn: () => Promise<T>,
  timeoutMs = FIRESTORE_TIMEOUT_MS
): Promise<T> {
  const breaker = ensureFirestoreBreaker();
  const result = await breaker.execute(() =>
    withTimeout(() => fn(), timeoutMs, { operation })
  );
  firestoreLifecycle.markReady("healthy");
  return result;
}

/**
 * Guard a Firestore read with timeout + circuit breaker + failsafe fallback (never throws).
 */
export async function runFirestoreSafe<T>(
  operation: string,
  fn: () => Promise<T>,
  fallback: T,
  timeoutMs = FIRESTORE_TIMEOUT_MS
): Promise<FailsafeResult<T>> {
  ensureFirestoreBreaker();
  const res = await withFailsafe<T>(() => fn(), {
    name: operation,
    timeoutMs,
    circuit: "firestore",
    fallback,
    onFallback: (err, reason) => {
      if (reason !== "circuit") {
        console.warn(`[Firestore] ${operation} degraded (${reason}):`, err);
      }
    },
  });
  if (res.ok) firestoreLifecycle.markReady("healthy");
  else firestoreLifecycle.markDegraded(`${operation}_${res.reason ?? "error"}`, res.error);
  return res;
}

/**
 * Guard a Firebase Auth operation with timeout + circuit breaker (throws on error).
 */
export async function runFirebaseAuth<T>(
  operation: string,
  fn: () => Promise<T>,
  timeoutMs = AUTH_TIMEOUT_MS
): Promise<T> {
  const breaker = ensureAuthBreaker();
  const result = await breaker.execute(() =>
    withTimeout(() => fn(), timeoutMs, { operation })
  );
  firebaseAuthLifecycle.markReady("healthy");
  return result;
}
