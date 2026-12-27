import { describe, expect, it } from "vitest";
import { CircuitBreaker } from "@/lib/resilience/circuit-breaker";
import { getTelemetrySnapshot, recordApiLatency, resetTelemetry } from "@/lib/utils/telemetry";
import { createSessionSchema } from "@/lib/validators/auth";
import { createTemplateSchema } from "@/lib/validators/template";

describe("resilience & validators", () => {
  it("opens circuit breaker after reaching failure threshold", () => {
    const cb = new CircuitBreaker("test-cb", {
      failureThreshold: 2,
      resetTimeoutMs: 5000,
      halfOpenSuccessThreshold: 1,
    });

    expect(cb.canExecute()).toBe(true);
    cb.recordFailure(new Error("fail 1"));
    expect(cb.getState()).toBe("CLOSED");
    cb.recordFailure(new Error("fail 2"));
    expect(cb.getState()).toBe("OPEN");
    expect(cb.canExecute()).toBe(false);
    cb.reset();
    expect(cb.getState()).toBe("CLOSED");
  });

  it("validates session and template payloads", () => {
    expect(createSessionSchema.safeParse({ idToken: "" }).success).toBe(false);
    expect(createSessionSchema.safeParse({ idToken: "valid-token-12345" }).success).toBe(true);

    expect(
      createTemplateSchema.safeParse({ name: "", html: "<div></div>", css: "div{}" }).success
    ).toBe(false);
    expect(
      createTemplateSchema.safeParse({
        name: "Clean",
        html: "<div>{{MESSAGE}}</div>",
        css: "div { color: white; }",
      }).success
    ).toBe(true);
  });

  it("tracks rolling p50/p95 API latencies and errors", () => {
    resetTelemetry();
    recordApiLatency("/api/v1/test", 10, 200);
    recordApiLatency("/api/v1/test", 20, 200);
    recordApiLatency("/api/v1/test", 100, 500);
    const snap = getTelemetrySnapshot();
    expect(snap.totalRequests).toBe(3);
    expect(snap.totalErrors).toBe(1);
    expect(snap.routes["/api/v1/test"].p95Ms).toBe(100);
  });
});
