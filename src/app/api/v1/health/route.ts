import { NextResponse } from "next/server";
import {
  getAllCircuitBreakerSnapshots,
  getAllFeatureSnapshots,
} from "@/lib/resilience";
import { isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { isRedisConfigured } from "@/lib/redis/client";
import { getTelemetrySnapshot } from "@/lib/utils/telemetry";
import { siteConfig } from "@/config/site";

export const dynamic = "force-dynamic";

export async function GET() {
  const circuits = getAllCircuitBreakerSnapshots();
  const features = getAllFeatureSnapshots();

  const hasOpenCircuit = circuits.some((c) => c.state === "OPEN");
  const hasFailedFeature = features.some((f) => f.state === "failed");
  const hasDegradedFeature = features.some((f) => f.state === "degraded");

  const status = hasFailedFeature
    ? "unhealthy"
    : hasOpenCircuit || hasDegradedFeature
    ? "degraded"
    : "healthy";

  const httpStatus = status === "unhealthy" ? 503 : 200;

  return NextResponse.json(
    {
      status,
      version: siteConfig.version,
      timestamp: Date.now(),
      dependencies: {
        firebaseAdmin: isFirebaseAdminConfigured() ? "configured" : "missing_env",
        redis: isRedisConfigured() ? "configured" : "missing_env",
      },
      circuits,
      features,
      telemetry: getTelemetrySnapshot(),
    },
    {
      status: httpStatus,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
