export type RestoreMode = "merge" | "replace";

export interface BackupPolicyRecord {
  id: string;
  data: Record<string, unknown>;
}

export interface BackupDocumentRecord {
  id: string;
  data: Record<string, unknown>;
}

export interface BackupProjectBundle {
  project: BackupDocumentRecord;
  policies: BackupPolicyRecord[];
  templates: BackupDocumentRecord[];
  presets: BackupDocumentRecord[];
  auditLogs: BackupDocumentRecord[];
}

export interface BackupSnapshot {
  schemaVersion: 1;
  app: "switchy-design-studio";
  scope: "project" | "full";
  createdAt: number;
  createdAtIso: string;
  projectId?: string;
  projects: BackupProjectBundle[];
  checksum: string;
}

export interface EncryptedBackupEnvelope {
  encrypted: true;
  algorithm: "aes-256-gcm";
  kdf: "sha256";
  iv: string;
  authTag: string;
  ciphertext: string;
  checksum: string;
  createdAt: number;
  scope: "project" | "full";
  projectId?: string;
}

export type BackupFilePayload = BackupSnapshot | EncryptedBackupEnvelope;

export interface RestoreDiffCounts {
  create: number;
  update: number;
  unchanged: number;
  delete: number;
}

export interface RestorePreview {
  projectId: string;
  mode: RestoreMode;
  projectAction: "update" | "unchanged";
  policies: RestoreDiffCounts;
  templates: RestoreDiffCounts;
  presets: RestoreDiffCounts;
  auditLogs: RestoreDiffCounts;
  totalChanges: number;
  warnings: string[];
}

export interface RestoreResult {
  projectId: string;
  mode: RestoreMode;
  applied: RestorePreview;
  safetySnapshot: BackupSnapshot;
  restoredAt: number;
}
