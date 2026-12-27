import type {
  FeatureLifecycleSnapshot,
  LifecycleState,
  LifecycleTransition,
} from "./types";

const MAX_HISTORY = 12;

export class FeatureLifecycle {
  readonly name: string;
  readonly circuitBreaker: string | null;

  private state: LifecycleState = "idle";
  private initializedAt: number | null = null;
  private lastTransitionAt: number = Date.now();
  private lastError: string | null = null;
  private history: LifecycleTransition[] = [];
  private cleanupFns: Array<() => void | Promise<void>> = [];

  constructor(name: string, circuitBreaker: string | null = null) {
    this.name = name;
    this.circuitBreaker = circuitBreaker;
  }

  private transition(to: LifecycleState, reason?: string): void {
    const now = Date.now();
    const from = this.state;
    this.state = to;
    this.lastTransitionAt = now;

    if (to === "ready" && this.initializedAt === null) {
      this.initializedAt = now;
    }

    this.history.push({ from, to, reason, timestamp: now });
    if (this.history.length > MAX_HISTORY) {
      this.history.shift();
    }
  }

  getState(): LifecycleState {
    return this.state;
  }

  markInitializing(reason?: string): void {
    if (this.state === "ready" || this.state === "initializing") return;
    this.transition("initializing", reason ?? "starting");
  }

  markReady(reason?: string): void {
    this.lastError = null;
    if (this.state === "ready") return;
    this.transition("ready", reason ?? "healthy");
  }

  markDegraded(reason: string, error?: unknown): void {
    this.lastError = error
      ? error instanceof Error
        ? error.message
        : String(error)
      : reason;
    if (this.state === "degraded") return;
    this.transition("degraded", reason);
  }

  markFailed(reason: string, error?: unknown): void {
    this.lastError = error
      ? error instanceof Error
        ? error.message
        : String(error)
      : reason;
    if (this.state === "failed") return;
    this.transition("failed", reason);
  }

  registerCleanup(fn: () => void | Promise<void>): void {
    this.cleanupFns.push(fn);
  }

  async dispose(reason = "shutdown"): Promise<void> {
    if (this.state === "disposed" || this.state === "disposing") return;
    this.transition("disposing", reason);
    const tasks = this.cleanupFns.splice(0, this.cleanupFns.length);
    await Promise.allSettled(
      tasks.map(async (fn) => {
        try {
          await fn();
        } catch {
          // Swallow cleanup failures so all disposers run
        }
      })
    );
    this.transition("disposed", reason);
  }

  getSnapshot(): FeatureLifecycleSnapshot {
    return {
      name: this.name,
      state: this.state,
      initializedAt: this.initializedAt,
      lastTransitionAt: this.lastTransitionAt,
      lastError: this.lastError,
      circuitBreaker: this.circuitBreaker,
      history: [...this.history],
    };
  }
}

type GlobalWithLifecycles = typeof globalThis & {
  __switchy_feature_lifecycles__?: Map<string, FeatureLifecycle>;
};

function getMap(): Map<string, FeatureLifecycle> {
  const g = globalThis as GlobalWithLifecycles;
  if (!g.__switchy_feature_lifecycles__) {
    g.__switchy_feature_lifecycles__ = new Map<string, FeatureLifecycle>();
  }
  return g.__switchy_feature_lifecycles__;
}

export function registerFeatureLifecycle(
  name: string,
  circuitBreaker: string | null = null
): FeatureLifecycle {
  const map = getMap();
  let instance = map.get(name);
  if (!instance) {
    instance = new FeatureLifecycle(name, circuitBreaker);
    map.set(name, instance);
  }
  return instance;
}

export function getAllFeatureSnapshots(): FeatureLifecycleSnapshot[] {
  return Array.from(getMap().values()).map((f) => f.getSnapshot());
}

export async function disposeAllFeatures(reason = "shutdown"): Promise<void> {
  const instances = Array.from(getMap().values());
  await Promise.allSettled(instances.map((f) => f.dispose(reason)));
}
