import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto";
import type {
  BackupFilePayload,
  BackupSnapshot,
  EncryptedBackupEnvelope,
} from "@/types/backup";

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(",")}]`;
  }
  const entries = Object.entries(value as Record<string, unknown>).sort(
    ([a], [b]) => a.localeCompare(b)
  );
  return `{${entries
    .map(([key, val]) => `${JSON.stringify(key)}:${stableStringify(val)}`)
    .join(",")}}`;
}

/**
 * Computes a deterministic SHA-256 checksum over the snapshot content
 * (excluding the `checksum` field itself).
 */
export function computeSnapshotChecksum(
  snapshot: Omit<BackupSnapshot, "checksum">
): string {
  const canonical = stableStringify(snapshot);
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

export function verifySnapshotChecksum(snapshot: BackupSnapshot): boolean {
  const { checksum, ...rest } = snapshot;
  if (!checksum || typeof checksum !== "string") return false;
  const expected = computeSnapshotChecksum(rest);
  if (checksum.length !== expected.length) return false;
  return checksum === expected;
}

export function deriveEncryptionKey(secret: string): Buffer {
  const trimmed = secret.trim();
  if (!trimmed) {
    throw new Error("BACKUP_ENCRYPTION_KEY is empty.");
  }
  return createHash("sha256").update(trimmed, "utf8").digest();
}

export function isEncryptedEnvelope(
  payload: BackupFilePayload
): payload is EncryptedBackupEnvelope {
  return Boolean(
    payload &&
      typeof payload === "object" &&
      "encrypted" in payload &&
      payload.encrypted === true
  );
}

export function encryptSnapshot(
  snapshot: BackupSnapshot,
  secret: string
): EncryptedBackupEnvelope {
  const key = deriveEncryptionKey(secret);
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const plaintext = Buffer.from(JSON.stringify(snapshot), "utf8");
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return {
    encrypted: true,
    algorithm: "aes-256-gcm",
    kdf: "sha256",
    iv: iv.toString("base64"),
    authTag: authTag.toString("base64"),
    ciphertext: ciphertext.toString("base64"),
    checksum: snapshot.checksum,
    createdAt: snapshot.createdAt,
    scope: snapshot.scope,
    ...(snapshot.projectId ? { projectId: snapshot.projectId } : {}),
  };
}

export function decryptSnapshot(
  envelope: EncryptedBackupEnvelope,
  secret: string
): BackupSnapshot {
  const key = deriveEncryptionKey(secret);
  const iv = Buffer.from(envelope.iv, "base64");
  const authTag = Buffer.from(envelope.authTag, "base64");
  const ciphertext = Buffer.from(envelope.ciphertext, "base64");

  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(authTag);

  const plaintext = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]).toString("utf8");

  const parsed = JSON.parse(plaintext) as BackupSnapshot;
  if (!verifySnapshotChecksum(parsed)) {
    throw new Error("Backup checksum verification failed after decryption.");
  }
  if (envelope.checksum && parsed.checksum !== envelope.checksum) {
    throw new Error("Backup envelope checksum mismatch.");
  }
  return parsed;
}
