import { adminDb } from "@/lib/firebase/admin";
import { runFirestore } from "@/lib/firebase/resilience";
import { registerFeatureLifecycle } from "@/lib/resilience";
import type { CustomPreset, ModeConfig } from "@/types/policy";

const presetsLifecycle = registerFeatureLifecycle("presets", "firestore");

function generatePresetId(): string {
  return `preset_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
}

export async function getPresets(
  projectId: string,
  limit = 50
): Promise<CustomPreset[]> {
  const safeLimit = Math.min(100, Math.max(1, limit));
  const snapshot = await runFirestore("presets:list", () =>
    adminDb
      .collection("projects")
      .doc(projectId)
      .collection("presets")
      .orderBy("createdAt", "desc")
      .limit(safeLimit)
      .get()
  );

  presetsLifecycle.markReady("healthy");
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as CustomPreset[];
}

export async function getPreset(
  projectId: string,
  presetId: string
): Promise<CustomPreset | null> {
  const doc = await runFirestore("presets:get", () =>
    adminDb
      .collection("projects")
      .doc(projectId)
      .collection("presets")
      .doc(presetId)
      .get()
  );

  presetsLifecycle.markReady("healthy");
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() } as CustomPreset;
}

export async function createPreset(
  projectId: string,
  name: string,
  config: ModeConfig
): Promise<CustomPreset> {
  const id = generatePresetId();
  const now = Date.now();

  const preset: CustomPreset = {
    id,
    name,
    config,
    createdAt: now,
    updatedAt: now,
  };

  await runFirestore("presets:create", () =>
    adminDb
      .collection("projects")
      .doc(projectId)
      .collection("presets")
      .doc(id)
      .set(preset)
  );

  presetsLifecycle.markReady("healthy");
  return preset;
}

export async function updatePreset(
  projectId: string,
  presetId: string,
  data: { name?: string; config?: ModeConfig }
): Promise<CustomPreset | null> {
  const ref = adminDb
    .collection("projects")
    .doc(projectId)
    .collection("presets")
    .doc(presetId);

  const doc = await runFirestore("presets:update:get", () => ref.get());
  if (!doc.exists) return null;

  const existing = doc.data() as CustomPreset;
  const updated: CustomPreset = {
    ...existing,
    id: presetId,
    name: data.name ?? existing.name,
    config: data.config ?? existing.config,
    updatedAt: Date.now(),
  };

  await runFirestore("presets:update:set", () => ref.set(updated));
  presetsLifecycle.markReady("healthy");
  return updated;
}

export async function deletePreset(
  projectId: string,
  presetId: string
): Promise<boolean> {
  const ref = adminDb
    .collection("projects")
    .doc(projectId)
    .collection("presets")
    .doc(presetId);

  const doc = await runFirestore("presets:delete:get", () => ref.get());
  if (!doc.exists) return false;

  await runFirestore("presets:delete", () => ref.delete());
  presetsLifecycle.markReady("healthy");
  return true;
}
