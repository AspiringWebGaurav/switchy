import { z } from "zod";

const docRecordSchema = z.object({
  id: z.string().min(1).max(200),
  data: z.record(z.string(), z.unknown()),
});

export const backupProjectBundleSchema = z.object({
  project: docRecordSchema,
  policies: z.array(docRecordSchema).max(50),
  templates: z.array(docRecordSchema).max(200),
  presets: z.array(docRecordSchema).max(200),
  auditLogs: z.array(docRecordSchema).max(1000).default([]),
});

export const backupSnapshotSchema = z.object({
  schemaVersion: z.literal(1),
  app: z.literal("switchy-design-studio"),
  scope: z.enum(["project", "full"]),
  createdAt: z.number().finite().positive(),
  createdAtIso: z.string().min(1),
  projectId: z.string().min(1).max(200).optional(),
  projects: z.array(backupProjectBundleSchema).min(1).max(500),
  checksum: z.string().regex(/^[a-f0-9]{64}$/i, "Invalid SHA-256 checksum"),
});

export const encryptedBackupEnvelopeSchema = z.object({
  encrypted: z.literal(true),
  algorithm: z.literal("aes-256-gcm"),
  kdf: z.literal("sha256"),
  iv: z.string().min(1),
  authTag: z.string().min(1),
  ciphertext: z.string().min(1),
  checksum: z.string().regex(/^[a-f0-9]{64}$/i, "Invalid SHA-256 checksum"),
  createdAt: z.number().finite().positive(),
  scope: z.enum(["project", "full"]),
  projectId: z.string().min(1).max(200).optional(),
});

export const backupPayloadSchema = z.union([
  backupSnapshotSchema,
  encryptedBackupEnvelopeSchema,
]);

export const restoreRequestSchema = z.object({
  action: z.enum(["preview", "apply"]),
  mode: z.enum(["merge", "replace"]).default("merge"),
  snapshot: backupPayloadSchema,
  includeAuditLogs: z.boolean().optional().default(false),
});

export type RestoreRequestInput = z.infer<typeof restoreRequestSchema>;
