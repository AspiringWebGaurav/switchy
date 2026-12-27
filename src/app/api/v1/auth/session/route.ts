import { NextRequest } from "next/server";
import { adminAuth } from "@/lib/firebase/admin";
import { runFirebaseAuth } from "@/lib/firebase/resilience";
import { createSessionCookie, upsertUser, revokeSession, verifySession } from "@/lib/services/auth.service";
import { SESSION_COOKIE_NAME, SESSION_MAX_AGE } from "@/config/constants";
import { createSessionSchema } from "@/lib/validators/auth";
import { checkEndpointRateLimit } from "@/lib/utils/rate-limit";
import { logger } from "@/lib/utils/logger";
import { success, error } from "@/lib/utils/response";
import { logAuthEvent } from "@/lib/services/audit.service";

function shouldUseSecureCookie(request?: NextRequest): boolean {
  if (process.env.VERCEL) return true;
  if (!request) return process.env.NODE_ENV === "production";
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (forwardedProto) return forwardedProto === "https";
  return request.nextUrl.protocol === "https:";
}

export async function GET() {
  try {
    const user = await verifySession();
    const res = success({ user });
    res.headers.set("Cache-Control", "no-store");
    return res;
  } catch (err) {
    logger.warn("auth.session_check_failed", {
      error: err instanceof Error ? err.message : String(err),
    });
    const res = success({ user: null });
    res.headers.set("Cache-Control", "no-store");
    return res;
  }
}

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") || "unknown";

    const rl = await checkEndpointRateLimit(ip, "auth:session", 20, 60);
    if (!rl.allowed) {
      const res = error("Too many sign-in attempts. Please wait a minute.", 429);
      res.headers.set("Retry-After", String(rl.retryAfter));
      return res;
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return error("Invalid JSON payload", 400);
    }

    const parsed = createSessionSchema.safeParse(body);
    if (!parsed.success) {
      return error(parsed.error.issues[0]?.message || "Missing idToken", 400);
    }

    const { idToken } = parsed.data;

    // Verify the ID token with timeout + circuit breaker
    const decoded = await runFirebaseAuth("auth:verifyIdToken", () =>
      adminAuth.verifyIdToken(idToken)
    );

    // Upsert user in Firestore
    await upsertUser(decoded);

    // Create session cookie
    const sessionCookie = await createSessionCookie(idToken);

    const response = success({ uid: decoded.uid });
    response.cookies.set(SESSION_COOKIE_NAME, sessionCookie, {
      httpOnly: true,
      secure: shouldUseSecureCookie(request),
      sameSite: "lax",
      maxAge: SESSION_MAX_AGE,
      path: "/",
    });

    // Log auth event (fire-and-forget)
    logAuthEvent("login", decoded.uid, decoded.email || "", ip === "unknown" ? undefined : ip);
    logger.info("auth.session_created", { uid: decoded.uid });

    return response;
  } catch (err) {
    logger.error("auth.session_create_failed", { error: err instanceof Error ? err.message : String(err) });
    return error("Failed to create session", 401);
  }
}

export async function DELETE(request?: NextRequest) {
  try {
    // Get current user before revoking session
    const user = await verifySession();
    
    await revokeSession();
    const response = success({ message: "Logged out" });
    response.cookies.set(SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      secure: shouldUseSecureCookie(request),
      sameSite: "lax",
      maxAge: 0,
      path: "/",
    });

    // Log auth event (fire-and-forget)
    if (user) {
      logAuthEvent("logout", user.uid, user.email || "");
    }

    return response;
  } catch (err) {
    logger.error("auth.session_delete_failed", {
      error: err instanceof Error ? err.message : String(err),
    });
    return error("Failed to logout", 500);
  }
}
