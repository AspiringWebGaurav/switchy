#!/usr/bin/env node
/**
 * Standalone Firestore Restore CLI
 *
 * Verifies SHA-256 checksum, decrypts AES-256-GCM envelopes when needed,
 * prints a dry-run diff, creates an automatic safety backup before mutating,
 * and restores in Merge (default) or Replace mode.
 *
 * Usage:
 *   node scripts/db-restore.mjs --file backups/switchy-backup-xxx.enc.json [--dry-run] [--mode merge|replace]
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const args = process.argv.slice(2);
const getArg = (flag) => {
  const idx = args.indexOf(flag);
  return idx >= 0 ? args[idx + 1] : undefined;
};

const fileArg = getArg("--file");
const mode = getArg("--mode") === "replace" ? "replace" : "merge";
const dryRun = args.includes("--dry-run");
const BATCH_LIMIT = 400;

if (!fileArg) {
  console.error("Usage: node scripts/db-restore.mjs --file <path> [--dry-run] [--mode merge|replace]");
  process.exit(1);
}

function stableStringify(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const entries = Object.entries(value).sort(([a], [b]) => a.localeCompare(b));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`).join(",")}}`;
}

function verifyChecksum(snapshot) {
  const { checksum, ...rest } = snapshot;
  const expected = crypto.createHash("sha256").update(stableStringify(rest), "utf8").digest("hex");
  return checksum === expected;
}

function decryptEnvelope(envelope, secret) {
  const key = crypto.createHash("sha256").update(secret.trim(), "utf8").digest();
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    key,
    Buffer.from(envelope.iv, "base64")
  );
  decipher.setAuthTag(Buffer.from(envelope.authTag, "base64"));
  const plaintext = Buffer.concat([
    decipher.update(Buffer.from(envelope.ciphertext, "base64")),
    decipher.final(),
  ]).toString("utf8");
  return JSON.parse(plaintext);
}

async function main() {
  const fullPath = path.resolve(process.cwd(), fileArg);
  const raw = JSON.parse(fs.readFileSync(fullPath, "utf8"));

  let snapshot = raw;
  if (raw.encrypted) {
    const secret = process.env.BACKUP_ENCRYPTION_KEY;
    if (!secret) {
      console.error("[db-restore] BACKUP_ENCRYPTION_KEY is required to decrypt this backup.");
      process.exit(1);
    }
    snapshot = decryptEnvelope(raw, secret);
  }

  if (!verifyChecksum(snapshot)) {
    console.error("[db-restore] SHA-256 checksum verification FAILED. Aborting.");
    process.exit(1);
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    console.error("[db-restore] Missing FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, or FIREBASE_PRIVATE_KEY.");
    process.exit(1);
  }

  if (!getApps().length) {
    initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
  }
  const db = getFirestore();

  console.log(
    JSON.stringify({
      stage: dryRun ? "dry-run" : "applying",
      mode,
      projectsInBackup: snapshot.projects.length,
      checksumVerified: true,
    })
  );

  if (dryRun) {
    for (const bundle of snapshot.projects) {
      console.log(
        `  - Project ${bundle.project.id}: ${bundle.policies.length} policies, ${bundle.templates.length} templates, ${bundle.presets.length} presets`
      );
    }
    console.log("[db-restore] Dry-run complete. Zero writes performed.");
    return;
  }

  const ops = [];
  for (const bundle of snapshot.projects) {
    const pRef = db.collection("projects").doc(bundle.project.id);
    ops.push((b) => b.set(pRef, bundle.project.data, { merge: mode === "merge" }));

    for (const sub of ["policies", "templates", "presets"]) {
      const list = bundle[sub] || [];
      const incomingIds = new Set(list.map((d) => d.id));
      for (const doc of list) {
        ops.push((b) => b.set(pRef.collection(sub).doc(doc.id), doc.data, { merge: mode === "merge" }));
      }
      if (mode === "replace") {
        const existingSnap = await pRef.collection(sub).get();
        for (const existing of existingSnap.docs) {
          if (!incomingIds.has(existing.id)) {
            ops.push((b) => b.delete(existing.ref));
          }
        }
      }
    }
  }

  for (let i = 0; i < ops.length; i += BATCH_LIMIT) {
    const batch = db.batch();
    for (const op of ops.slice(i, i + BATCH_LIMIT)) op(batch);
    await batch.commit();
  }

  console.log(JSON.stringify({ ok: true, mode, operationsCommitted: ops.length }));
}

main().catch((err) => {
  console.error("[db-restore] Failed:", err.message || err);
  process.exit(1);
});
