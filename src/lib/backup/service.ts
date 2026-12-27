import { adminDb } from "@/lib/firebase/admin";
import { runFirestore } from "@/lib/firebase/resilience";
import { redisDel } from "@/lib/redis/client";
import {
  computeSnapshotChecksum,
  decryptSnapshot,
  encryptSnapshot,
  isEncryptedEnvelope,
  verifySnapshotChecksum,
} from "@/lib/backup/crypto";
import type {
  BackupDocumentRecord,
  BackupFilePayload,
  BackupProjectBundle,
  BackupSnapshot,
  RestoreDiffCounts,
  RestoreMode,
  RestorePreview,
  RestoreResult,
} from "@/types/backup";

const MAX_AUDIT_LOGS_PER_PROJECT = 500;
const FIRESTORE_BATCH_LIMIT = 400;

function canonicalEqual(a: unknown, b: unknown): boolean {
  return JSON.stringify(sortKeys(a)) === JSON.stringify(sortKeys(b));
}

function sortKeys(value: unknown): unknown {
  if (value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map(sortKeys);
  const sorted: Record<string, unknown> = {};
  for (const key of Object.keys(value as Record<string, unknown>).sort()) {
    sorted[key] = sortKeys((value as Record<string, unknown>)[key]);
  }
  return sorted;
}

function sanitizeRecordData(data: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (value === undefined) continue;
    out[key] = value;
  }
  return out;
}

async function readSubcollection(
  projectId: string,
  subcollection: string,
  limit?: number
): Promise<BackupDocumentRecord[]> {
  const ref = adminDb.collection("projects").doc(projectId).collection(subcollection);
  const query = limit ? ref.orderBy("timestamp", "desc").limit(limit) : ref;
  const snap = await runFirestore(`backup:read:${subcollection}`, () => query.get());
  return snap.docs.map((doc) => ({
    id: doc.id,
    data: sanitizeRecordData(doc.data() as Record<string, unknown>),
  }));
}

export async function buildProjectBundle(projectId: string): Promise<BackupProjectBundle> {
  const projectDoc = await runFirestore("backup:read:project", () =>
    adminDb.collection("projects").doc(projectId).get()
  );

  if (!projectDoc.exists) {
    throw new Error(`Project ${projectId} not found`);
  }

  const [policies, templates, presets, auditLogs] = await Promise.all([
    readSubcollection(projectId, "policies"),
    readSubcollection(projectId, "templates"),
    readSubcollection(projectId, "presets"),
    readSubcollection(projectId, "audit_logs", MAX_AUDIT_LOGS_PER_PROJECT),
  ]);

  return {
    project: {
      id: projectDoc.id,
      data: sanitizeRecordData(projectDoc.data() as Record<string, unknown>),
    },
    policies,
    templates,
    presets,
    auditLogs,
  };
}

export function createBackupSnapshot(
  scope: "project" | "full",
  projects: BackupProjectBundle[],
  projectId?: string
): BackupSnapshot {
  const createdAt = Date.now();
  const base: Omit<BackupSnapshot, "checksum"> = {
    schemaVersion: 1,
    app: "switchy-design-studio",
    scope,
    createdAt,
    createdAtIso: new Date(createdAt).toISOString(),
    ...(projectId ? { projectId } : {}),
    projects,
  };
  return {
    ...base,
    checksum: computeSnapshotChecksum(base),
  };
}

export async function exportProjectBackup(
  projectId: string,
  options: { encrypt?: boolean } = {}
): Promise<BackupFilePayload> {
  const bundle = await buildProjectBundle(projectId);
  const snapshot = createBackupSnapshot("project", [bundle], projectId);

  if (options.encrypt) {
    const key = process.env.BACKUP_ENCRYPTION_KEY;
    if (!key) {
      throw new Error("BACKUP_ENCRYPTION_KEY is not configured on the server.");
    }
    return encryptSnapshot(snapshot, key);
  }

  return snapshot;
}

export function unwrapAndVerifyBackup(payload: BackupFilePayload): BackupSnapshot {
  if (isEncryptedEnvelope(payload)) {
    const key = process.env.BACKUP_ENCRYPTION_KEY;
    if (!key) {
      throw new Error("BACKUP_ENCRYPTION_KEY is required to restore an encrypted backup.");
    }
    return decryptSnapshot(payload, key);
  }

  if (!verifySnapshotChecksum(payload)) {
    throw new Error("Backup integrity check failed: SHA-256 checksum mismatch.");
  }
  return payload;
}

function diffCollection(
  existing: BackupDocumentRecord[],
  incoming: BackupDocumentRecord[],
  mode: RestoreMode
): RestoreDiffCounts {
  const existingMap = new Map(existing.map((d) => [d.id, d.data]));
  const incomingIds = new Set(incoming.map((d) => d.id));
  const counts: RestoreDiffCounts = { create: 0, update: 0, unchanged: 0, delete: 0 };

  for (const doc of incoming) {
    const prev = existingMap.get(doc.id);
    if (!prev) {
      counts.create++;
    } else if (canonicalEqual(prev, doc.data)) {
      counts.unchanged++;
    } else {
      counts.update++;
    }
  }

  if (mode === "replace") {
    for (const doc of existing) {
      if (!incomingIds.has(doc.id)) {
        counts.delete++;
      }
    }
  }

  return counts;
}

function sumCounts(c: RestoreDiffCounts): number {
  return c.create + c.update + c.delete;
}

export function extractTargetBundle(
  snapshot: BackupSnapshot,
  projectId: string
): BackupProjectBundle {
  const match = snapshot.projects.find((b) => b.project.id === projectId);
  if (match) return match;
  if (snapshot.projects.length === 1) return snapshot.projects[0];
  throw new Error(
    `Backup contains ${snapshot.projects.length} projects and none match project ID "${projectId}".`
  );
}

export async function previewProjectRestore(
  projectId: string,
  payload: BackupFilePayload,
  mode: RestoreMode,
  includeAuditLogs = false
): Promise<{ snapshot: BackupSnapshot; preview: RestorePreview }> {
  const snapshot = unwrapAndVerifyBackup(payload);
  const incoming = extractTargetBundle(snapshot, projectId);
  const current = await buildProjectBundle(projectId);

  const warnings: string[] = [];
  if (incoming.project.id !== projectId) {
    warnings.push(
      `Restoring snapshot originally exported from project "${incoming.project.id}" into "${projectId}". Ownership and ID will be preserved.`
    );
  }
  if (mode === "replace") {
    warnings.push(
      "Replace mode deletes policies, templates, and presets that are absent from the backup snapshot."
    );
  }

  // Never overwrite ownerId or id during restore
  const sanitizedIncomingProject = {
    ...incoming.project.data,
    id: current.project.data.id,
    ownerId: current.project.data.ownerId,
  };

  const projectAction = canonicalEqual(current.project.data, sanitizedIncomingProject)
    ? "unchanged"
    : "update";

  const policies = diffCollection(current.policies, incoming.policies, mode);
  const templates = diffCollection(current.templates, incoming.templates, mode);
  const presets = diffCollection(current.presets, incoming.presets, mode);
  const auditLogs = includeAuditLogs
    ? diffCollection(current.auditLogs, incoming.auditLogs, "merge")
    : { create: 0, update: 0, unchanged: current.auditLogs.length, delete: 0 };

  const totalChanges =
    (projectAction === "update" ? 1 : 0) +
    sumCounts(policies) +
    sumCounts(templates) +
    sumCounts(presets) +
    (includeAuditLogs ? sumCounts(auditLogs) : 0);

  return {
    snapshot,
    preview: {
      projectId,
      mode,
      projectAction,
      policies,
      templates,
      presets,
      auditLogs,
      totalChanges,
      warnings,
    },
  };
}

async function commitBatchedOps(
  ops: Array<(batch: FirebaseFirestore.WriteBatch) => void>
): Promise<void> {
  for (let i = 0; i < ops.length; i += FIRESTORE_BATCH_LIMIT) {
    const chunk = ops.slice(i, i + FIRESTORE_BATCH_LIMIT);
    const batch = adminDb.batch();
    for (const op of chunk) op(batch);
    await runFirestore("backup:restore:commit", () => batch.commit());
  }
}

export async function restoreProjectBackup(
  projectId: string,
  ownerId: string,
  payload: BackupFilePayload,
  options: { mode: RestoreMode; includeAuditLogs?: boolean }
): Promise<RestoreResult> {
  const { mode, includeAuditLogs = false } = options;
  const current = await buildProjectBundle(projectId);
  if (current.project.data.ownerId !== ownerId) {
    throw new Error("Forbidden");
  }

  // Always create an automatic pre-restore safety snapshot before mutating anything
  const safetySnapshot = createBackupSnapshot("project", [current], projectId);
  const { snapshot, preview } = await previewProjectRestore(
    projectId,
    payload,
    mode,
    includeAuditLogs
  );
  const incoming = extractTargetBundle(snapshot, projectId);
  const projectRef = adminDb.collection("projects").doc(projectId);

  const ops: Array<(batch: FirebaseFirestore.WriteBatch) => void> = [];

  // 1. Update project document while preserving id & ownerId
  const safeProjectData: Record<string, unknown> = {
    ...sanitizeRecordData(incoming.project.data),
    id: projectId,
    ownerId,
    updatedAt: Date.now(),
  };
  ops.push((batch) => batch.set(projectRef, safeProjectData, { merge: mode === "merge" }));

  // Helper to queue subcollection sync
  const queueSubcollection = (
    sub: string,
    existingDocs: BackupDocumentRecord[],
    incomingDocs: BackupDocumentRecord[],
    allowDelete: boolean
  ) => {
    const subRef = projectRef.collection(sub);
    const incomingIds = new Set(incomingDocs.map((d) => d.id));

    for (const doc of incomingDocs) {
      ops.push((batch) =>
        batch.set(subRef.doc(doc.id), sanitizeRecordData(doc.data), {
          merge: mode === "merge",
        })
      );
    }

    if (allowDelete && mode === "replace") {
      for (const existing of existingDocs) {
        if (!incomingIds.has(existing.id)) {
          ops.push((batch) => batch.delete(subRef.doc(existing.id)));
        }
      }
    }
  };

  queueSubcollection("policies", current.policies, incoming.policies, true);
  queueSubcollection("templates", current.templates, incoming.templates, true);
  queueSubcollection("presets", current.presets, incoming.presets, true);
  if (includeAuditLogs) {
    // Audit logs are append/merge only to preserve compliance history
    queueSubcollection("audit_logs", current.auditLogs, incoming.auditLogs, false);
  }

  await commitBatchedOps(ops);

  // Invalidate Redis caches so UI and /decide immediately reflect restored state
  await Promise.all([
    redisDel(`project:${projectId}`),
    redisDel(`decide:${projectId}`),
    redisDel(`mode:event:${projectId}`),
    redisDel(`settings:event:${projectId}`),
  ]);

  return {
    projectId,
    mode,
    applied: preview,
    safetySnapshot,
    restoredAt: Date.now(),
  };
}
