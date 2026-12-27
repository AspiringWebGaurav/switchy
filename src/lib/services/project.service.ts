import { adminDb } from "@/lib/firebase/admin";
import { runFirestore, runFirestoreSafe } from "@/lib/firebase/resilience";
import { registerFeatureLifecycle } from "@/lib/resilience";
import { generatePublicKey } from "@/lib/utils/keys";
import { DEFAULT_MODE_POLICY } from "@/config/policies";
import { redisDel, redisGet, redisSet } from "@/lib/redis/client";
import type { Project } from "@/types/project";
import type { ModePolicy } from "@/types/policy";

const projectsLifecycle = registerFeatureLifecycle("projects", "firestore");
const getProjectsRef = () => adminDb.collection("projects");

export async function createProject(
  ownerId: string,
  name: string
): Promise<Project> {
  const now = Date.now();
  const docRef = getProjectsRef().doc();
  const project: Project = {
    id: docRef.id,
    ownerId,
    name,
    publicKey: generatePublicKey(),
    currentMode: DEFAULT_MODE_POLICY.value,
    createdAt: now,
    updatedAt: now,
  };

  await runFirestore("projects:create", () => docRef.set(project));

  // Create default mode policy
  const policy: ModePolicy = {
    ...DEFAULT_MODE_POLICY,
    updatedAt: now,
    updatedBy: ownerId,
  };
  await runFirestore("projects:createPolicy", () =>
    docRef.collection("policies").doc("mode").set(policy)
  );

  projectsLifecycle.markReady("healthy");
  return project;
}

export async function getProjectsByOwner(
  ownerId: string,
  limit = 50
): Promise<Project[]> {
  const safeLimit = Math.min(100, Math.max(1, limit));
  const snapshot = await runFirestore("projects:listByOwner", () =>
    getProjectsRef()
      .where("ownerId", "==", ownerId)
      .orderBy("createdAt", "desc")
      .limit(safeLimit)
      .get()
  );

  projectsLifecycle.markReady("healthy");
  return snapshot.docs.map((doc) => doc.data() as Project);
}

export async function getProjectById(
  projectId: string
): Promise<Project | null> {
  const cacheKey = `project:${projectId}`;
  const cached = await redisGet<Project>(cacheKey);
  if (cached) {
    projectsLifecycle.markReady("cache_hit");
    return cached;
  }

  const res = await runFirestoreSafe<Project | null>(
    "projects:getById",
    async () => {
      const doc = await getProjectsRef().doc(projectId).get();
      if (!doc.exists) return null;
      return doc.data() as Project;
    },
    null
  );

  if (res.ok && res.value) {
    await redisSet(cacheKey, res.value, 300); // 5-minute TTL
    projectsLifecycle.markReady("healthy");
  } else if (!res.ok) {
    projectsLifecycle.markDegraded("read_failed", res.error);
  }
  return res.value;
}

export async function getProjectByPublicKey(
  projectId: string,
  publicKey: string
): Promise<Project | null> {
  const project = await getProjectById(projectId);
  if (!project || project.publicKey !== publicKey) return null;
  return project;
}

export async function updateProject(
  projectId: string,
  data: Partial<Pick<Project, "name" | "enabled" | "detected" | "activeTemplateId" | "settings">>
): Promise<void> {
  await runFirestore("projects:update", () =>
    getProjectsRef().doc(projectId).update({
      ...data,
      updatedAt: Date.now(),
    })
  );

  // Invalidate project and decision caches when data changes
  await redisDel(`project:${projectId}`);
  if (data.enabled !== undefined || data.activeTemplateId !== undefined || data.settings !== undefined) {
    await redisDel(`decide:${projectId}`);
  }
  projectsLifecycle.markReady("healthy");
}

export async function deleteProject(projectId: string): Promise<void> {
  const docRef = getProjectsRef().doc(projectId);

  // Delete policies sub-collection
  const policies = await runFirestore("projects:delete:listPolicies", () =>
    docRef.collection("policies").get()
  );
  const batch = adminDb.batch();
  policies.docs.forEach((doc) => batch.delete(doc.ref));
  batch.delete(docRef);

  await runFirestore("projects:delete:commit", () => batch.commit());

  // Invalidate cached project and decision
  await redisDel(`project:${projectId}`);
  await redisDel(`decide:${projectId}`);
  projectsLifecycle.markReady("healthy");
}
