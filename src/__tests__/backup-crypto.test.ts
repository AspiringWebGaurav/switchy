import { describe, expect, it } from "vitest";
import {
  computeSnapshotChecksum,
  decryptSnapshot,
  encryptSnapshot,
  isEncryptedEnvelope,
  verifySnapshotChecksum,
} from "@/lib/backup/crypto";
import { backupPayloadSchema, restoreRequestSchema } from "@/lib/backup/schema";
import type { BackupSnapshot } from "@/types/backup";

function makeSnapshot(): BackupSnapshot {
  const base: Omit<BackupSnapshot, "checksum"> = {
    schemaVersion: 1,
    app: "switchy-design-studio",
    scope: "project",
    createdAt: 1735000000000,
    createdAtIso: "2024-12-24T00:00:00.000Z",
    projectId: "proj_123",
    projects: [
      {
        project: {
          id: "proj_123",
          data: { id: "proj_123", ownerId: "user_1", name: "Demo App" },
        },
        policies: [{ id: "mode", data: { type: "mode", value: "live" } }],
        templates: [],
        presets: [],
        auditLogs: [],
      },
    ],
  };
  return { ...base, checksum: computeSnapshotChecksum(base) };
}

describe("backup crypto & integrity", () => {
  it("computes and verifies deterministic SHA-256 checksums", () => {
    const snap = makeSnapshot();
    expect(verifySnapshotChecksum(snap)).toBe(true);

    const tampered: BackupSnapshot = {
      ...snap,
      projects: [
        {
          ...snap.projects[0],
          project: { id: "proj_123", data: { name: "Tampered" } },
        },
      ],
    };
    expect(verifySnapshotChecksum(tampered)).toBe(false);
  });

  it("encrypts and decrypts snapshots with AES-256-GCM", () => {
    const snap = makeSnapshot();
    const secret = "test-strong-encryption-key-12345";
    const envelope = encryptSnapshot(snap, secret);

    expect(isEncryptedEnvelope(envelope)).toBe(true);
    expect(envelope.algorithm).toBe("aes-256-gcm");
    expect(backupPayloadSchema.safeParse(envelope).success).toBe(true);

    const restored = decryptSnapshot(envelope, secret);
    expect(restored).toEqual(snap);
  });

  it("rejects decryption with the wrong key or tampered ciphertext", () => {
    const snap = makeSnapshot();
    const envelope = encryptSnapshot(snap, "key-alpha");

    expect(() => decryptSnapshot(envelope, "key-beta")).toThrow();

    const tampered = {
      ...envelope,
      ciphertext: Buffer.from("corrupted").toString("base64"),
    };
    expect(() => decryptSnapshot(tampered, "key-alpha")).toThrow();
  });

  it("validates restore request payloads via Zod", () => {
    const snap = makeSnapshot();
    const valid = restoreRequestSchema.safeParse({
      action: "preview",
      mode: "merge",
      snapshot: snap,
    });
    expect(valid.success).toBe(true);

    const invalid = restoreRequestSchema.safeParse({
      action: "delete-all",
      snapshot: {},
    });
    expect(invalid.success).toBe(false);
  });
});
