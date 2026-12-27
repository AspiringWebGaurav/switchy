import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mockVerifySession = vi.fn();
const mockGetProjectsByOwner = vi.fn();
const mockCreateProject = vi.fn();
const mockGetProjectById = vi.fn();
const mockGetModePolicy = vi.fn();
const mockUpdateModePolicy = vi.fn();
const mockGetDecision = vi.fn();
const mockCheckEndpointRateLimit = vi.fn();
const mockCheckRateLimit = vi.fn();
const mockGetIdempotentResponse = vi.fn();
const mockStoreIdempotentResponse = vi.fn();
const mockLogAuditEvent = vi.fn();

vi.mock("@/lib/services/auth.service", () => ({
  verifySession: () => mockVerifySession(),
}));

vi.mock("@/lib/services/project.service", () => ({
  getProjectsByOwner: (...args: unknown[]) => mockGetProjectsByOwner(...args),
  createProject: (...args: unknown[]) => mockCreateProject(...args),
  getProjectById: (...args: unknown[]) => mockGetProjectById(...args),
}));

vi.mock("@/lib/services/policy.service", () => ({
  getModePolicy: (...args: unknown[]) => mockGetModePolicy(...args),
  updateModePolicy: (...args: unknown[]) => mockUpdateModePolicy(...args),
}));

vi.mock("@/lib/services/user.service", () => ({
  getUserById: vi.fn().mockResolvedValue(null),
}));

vi.mock("@/lib/services/decision.service", () => ({
  getDecision: (...args: unknown[]) => mockGetDecision(...args),
}));

vi.mock("@/lib/services/audit.service", () => ({
  logAuditEvent: (...args: unknown[]) => mockLogAuditEvent(...args),
}));

vi.mock("@/lib/utils/rate-limit", () => ({
  checkEndpointRateLimit: (...args: unknown[]) => mockCheckEndpointRateLimit(...args),
  checkRateLimit: (...args: unknown[]) => mockCheckRateLimit(...args),
  extractClientIp: () => "127.0.0.1",
}));

vi.mock("@/lib/utils/idempotency", () => ({
  readIdempotencyKey: (req: NextRequest, scope: string) => {
    const raw = req.headers.get("idempotency-key")?.trim();
    return raw ? `idemp:${scope}:${raw}` : null;
  },
  getIdempotentResponse: (...args: unknown[]) => mockGetIdempotentResponse(...args),
  storeIdempotentResponse: (...args: unknown[]) => mockStoreIdempotentResponse(...args),
}));

import { GET as getProjects, POST as createProjectHandler } from "@/app/api/v1/projects/route";
import { PATCH as patchPolicy } from "@/app/api/v1/projects/[id]/policy/route";
import { GET as getDecide } from "@/app/api/v1/decide/route";

describe("API route integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCheckEndpointRateLimit.mockResolvedValue({ allowed: true, remaining: 19, retryAfter: 0 });
    mockCheckRateLimit.mockResolvedValue({ allowed: true, remaining: 59, retryAfter: 0 });
    mockGetIdempotentResponse.mockResolvedValue(null);
    mockStoreIdempotentResponse.mockResolvedValue(undefined);
  });

  it("rejects unauthenticated GET /api/v1/projects with 401", async () => {
    mockVerifySession.mockResolvedValue(null);
    const res = await getProjects();
    expect(res.status).toBe(401);
  });

  it("enforces rate limits on POST /api/v1/projects with 429 and Retry-After", async () => {
    mockVerifySession.mockResolvedValue({ uid: "user_1", email: "a@example.com" });
    mockCheckEndpointRateLimit.mockResolvedValue({ allowed: false, remaining: 0, retryAfter: 45 });

    const req = new NextRequest("http://localhost:3000/api/v1/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Demo" }),
    });
    const res = await createProjectHandler(req);
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBe("45");
  });

  it("creates a project and stores idempotent response when Idempotency-Key is sent", async () => {
    mockVerifySession.mockResolvedValue({ uid: "user_1", email: "a@example.com" });
    mockCreateProject.mockResolvedValue({
      id: "proj_1",
      ownerId: "user_1",
      name: "Demo",
      publicKey: "sw_pub_123",
      currentMode: "live",
    });
    mockGetModePolicy.mockResolvedValue({ value: "live" });

    const req = new NextRequest("http://localhost:3000/api/v1/projects", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": "req-abc-123",
      },
      body: JSON.stringify({ name: "Demo" }),
    });
    const res = await createProjectHandler(req);
    expect(res.status).toBe(201);
    expect(mockStoreIdempotentResponse).toHaveBeenCalledWith(
      "idemp:projects:create:user_1:req-abc-123",
      201,
      expect.objectContaining({ data: expect.objectContaining({ id: "proj_1" }) })
    );
  });

  it("forbids PATCH /api/v1/projects/[id]/policy for non-owners with 403", async () => {
    mockVerifySession.mockResolvedValue({ uid: "intruder", email: "x@example.com" });
    mockGetProjectById.mockResolvedValue({ id: "proj_1", ownerId: "owner_1", settings: {} });

    const req = new NextRequest("http://localhost:3000/api/v1/projects/proj_1/policy", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value: "maintenance" }),
    });
    const res = await patchPolicy(req, { params: Promise.resolve({ id: "proj_1" }) });
    expect(res.status).toBe(403);
  });

  it("returns cached edge headers on GET /api/v1/decide", async () => {
    mockGetDecision.mockResolvedValue({
      mode: "live",
      message: null,
      buttonText: null,
      redirect: null,
      timestamp: Date.now(),
    });

    const req = new NextRequest("http://localhost:3000/api/v1/decide?projectId=proj_1&key=sw_pub_123");
    const res = await getDecide(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toContain("s-maxage=5");
    expect(res.headers.get("X-RateLimit-Remaining")).toBe("59");
  });
});
