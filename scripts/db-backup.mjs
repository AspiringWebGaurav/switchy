#!/usr/bin/env node
/**
 * Standalone Firestore Backup CLI (Zero Vercel Hobby Burn)
 *
 * Exports all Switchy projects + subcollections (policies, templates, presets, audit_logs)
 * to a checksummed JSON snapshot (AES-256-GCM encrypted when BACKUP_ENCRYPTION_KEY is set).
 * Applies 7-daily / 4-weekly retention cleanup on the output directory.
 *
 * Usage:
 *   node scripts/db-backup.mjs [--out backups] [--plain]
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const args = process.argv.slice(2);
const outIdx = args.indexOf("--out");
const outDir = path.resolve(process.cwd(), outIdx >= 0 && args[outIdx + 1] ? args[outIdx + 1] : "backups");
const forcePlain = args.includes("--plain");
const MAX_AUDIT_LOGS = 500;
const DAILY_RETENTION = 7;
const WEEKLY_RETENTION = 4;

function stableStringify(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const entries = Object.entries(value).sort(([a], [b]) => a.localeCompare(b));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`).join(",")}}`;
}

function computeChecksum(snapshotWithoutChecksum) {
  return crypto.createHash("sha256").update(stableStringify(snapshotWithoutChecksum), "utf8").digest("hex");
}

function encryptSnapshot(snapshot, secret) {
  const key = crypto.createHash("sha256").update(secret.trim(), "utf8").digest();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(snapshot), "utf8"), cipher.final()]);
  return {
    encrypted: true,
    algorithm: "aes-256-gcm",
    kdf: "sha256",
    iv: iv.toString("base64"),
    authTag: cipher.getAuthTag().toString("base64"),
    ciphertext: ciphertext.toString("base64"),
    checksum: snapshot.checksum,
    createdAt: snapshot.createdAt,
    scope: snapshot.scope,
  };
}

function applyRetentionPolicy(dir) {
  if (!fs.existsSync(dir)) return 0;
  const files = fs
    .readdirSync(dir)
    .filter((f) => /^switchy-backup-.*\.(enc\.)?json$/.test(f))
    .map((name) => {
      const fullPath = path.join(dir, name);
      return { name, fullPath, mtimeMs: fs.statSync(fullPath).mtimeMs };
    })
    .sort((a, b) => b.mtimeMs - a.mtimeMs);

  const keep = new Set();
  const keptDaily = new Set();
  const keptWeekly = new Set();

  for (const file of files) {
    const date = new Date(file.mtimeMs);
    const dayKey = date.toISOString().slice(0, 10);
    const weekStart = new Date(date);
    weekStart.setUTCDate(date.getUTCDate() - date.getUTCDay());
    const weekKey = weekStart.toISOString().slice(0, 10);

    if (keptDaily.size < DAILY_RETENTION && !keptDaily.has(dayKey)) {
      keptDaily.add(dayKey);
      keep.add(file.name);
      continue;
    }
    if (keptWeekly.size < WEEKLY_RETENTION && !keptWeekly.has(weekKey)) {
      keptWeekly.add(weekKey);
      keep.add(file.name);
    }
  }

  // Always keep the newest backup even if timestamps match
  if (files[0]) keep.add(files[0].name);

  let removed = 0;
  for (const file of files) {
    if (!keep.has(file.name)) {
      fs.unlinkSync(file.fullPath);
      removed++;
    }
  }
  return removed;
}

async function main() {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    console.error("[db-backup] Missing FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, or FIREBASE_PRIVATE_KEY.");
    process.exit(1);
  }

  if (!getApps().length) {
    initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
  }
  const db = getFirestore();

  const projectsSnap = await db.collection("projects").get();
  const bundles = [];

  for (const doc of projectsSnap.docs) {
    const pRef = db.collection("projects").doc(doc.id);
    const [policiesSnap, templatesSnap, presetsSnap, auditSnap] = await Promise.all([
      pRef.collection("policies").get(),
      pRef.collection("templates").get(),
      pRef.collection("presets").get(),
      pRef.collection("audit_logs").orderBy("timestamp", "desc").limit(MAX_AUDIT_LOGS).get(),
    ]);

    bundles.push({
      project: { id: doc.id, data: doc.data() },
      policies: policiesSnap.docs.map((d) => ({ id: d.id, data: d.data() })),
      templates: templatesSnap.docs.map((d) => ({ id: d.id, data: d.data() })),
      presets: presetsSnap.docs.map((d) => ({ id: d.id, data: d.data() })),
      auditLogs: auditSnap.docs.map((d) => ({ id: d.id, data: d.data() })),
    });
  }

  const createdAt = Date.now();
  const base = {
    schemaVersion: 1,
    app: "switchy-design-studio",
    scope: "full",
    createdAt,
    createdAtIso: new Date(createdAt).toISOString(),
    projects: bundles,
  };
  const snapshot = { ...base, checksum: computeChecksum(base) };

  const encryptionKey = process.env.BACKUP_ENCRYPTION_KEY;
  const shouldEncrypt = Boolean(encryptionKey && !forcePlain);
  const payload = shouldEncrypt ? encryptSnapshot(snapshot, encryptionKey) : snapshot;

  fs.mkdirSync(outDir, { recursive: true });
  const stamp = new Date(createdAt).toISOString().replace(/[:.]/g, "-");
  const filename = `switchy-backup-${stamp}${shouldEncrypt ? ".enc" : ""}.json`;
  const targetPath = path.join(outDir, filename);

  fs.writeFileSync(targetPath, JSON.stringify(payload, null, 2), "utf8");
  const pruned = applyRetentionPolicy(outDir);

  console.log(
    JSON.stringify({
      ok: true,
      file: targetPath,
      projects: bundles.length,
      encrypted: shouldEncrypt,
      checksum: snapshot.checksum,
      prunedOldBackups: pruned,
    })
  );
}

main().catch((err) => {
  console.error("[db-backup] Failed:", err.message || err);
  process.exit(1);
});
