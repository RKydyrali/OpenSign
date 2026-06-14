import type { AppSettings, ConversationEntry, GesturePack, GestureSample } from "@/types/gesture";
import { DEFAULT_SETTINGS } from "@/types/gesture";
import { openDB, type DBSchema, type IDBPDatabase } from "idb";

const SETTINGS_KEY = "opensign-settings";
const HISTORY_KEY = "opensign-history";
const DB_NAME = "opensign-db";
const DB_VERSION = 1;

interface OpenSignDB extends DBSchema {
  samples: {
    key: string;
    value: GestureSample;
    indexes: { "by-label": string };
  };
  packs: {
    key: string;
    value: GesturePack;
  };
  models: {
    key: string;
    value: { label: string; weights: ArrayBuffer; updatedAt: number };
  };
}

let dbPromise: Promise<IDBPDatabase<OpenSignDB>> | null = null;

function getDb(): Promise<IDBPDatabase<OpenSignDB>> {
  if (!dbPromise) {
    dbPromise = openDB<OpenSignDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const samples = db.createObjectStore("samples", { keyPath: "id" });
        samples.createIndex("by-label", "label");
        db.createObjectStore("packs", { keyPath: "label" });
        db.createObjectStore("models", { keyPath: "label" });
      },
    });
  }
  return dbPromise;
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

/**
 * Loads app settings from localStorage with defaults.
 */
export function loadSettings(): AppSettings {
  if (!isBrowser()) {
    return DEFAULT_SETTINGS;
  }
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return DEFAULT_SETTINGS;
    }
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/**
 * Persists app settings to localStorage.
 */
export function saveSettings(settings: AppSettings): void {
  if (!isBrowser()) {
    return;
  }
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

/**
 * Loads conversation history from localStorage.
 */
export function loadHistory(): ConversationEntry[] {
  if (!isBrowser()) {
    return [];
  }
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) {
      return [];
    }
    return JSON.parse(raw) as ConversationEntry[];
  } catch {
    return [];
  }
}

/**
 * Saves conversation history to localStorage.
 */
export function saveHistory(entries: ConversationEntry[]): void {
  if (!isBrowser()) {
    return;
  }
  localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
}

/**
 * Stores a gesture sample in IndexedDB.
 */
export async function saveGestureSample(sample: GestureSample): Promise<void> {
  const db = await getDb();
  await db.put("samples", sample);
}

/**
 * Retrieves all gesture samples for a label.
 */
export async function getSamplesByLabel(label: string): Promise<GestureSample[]> {
  const db = await getDb();
  return db.getAllFromIndex("samples", "by-label", label);
}

/**
 * Retrieves all stored gesture samples.
 */
export async function getAllSamples(): Promise<GestureSample[]> {
  const db = await getDb();
  return db.getAll("samples");
}

/**
 * Deletes all samples for a label.
 */
export async function deleteSamplesByLabel(label: string): Promise<void> {
  const db = await getDb();
  const samples = await getSamplesByLabel(label);
  const tx = db.transaction("samples", "readwrite");
  await Promise.all(samples.map((sample) => tx.store.delete(sample.id)));
  await tx.done;
}

/**
 * Saves a gesture pack to IndexedDB.
 */
export async function saveGesturePack(pack: GesturePack): Promise<void> {
  const db = await getDb();
  await db.put("packs", pack);
  for (const sample of pack.samples) {
    await db.put("samples", sample);
  }
}

/**
 * Lists all gesture packs.
 */
export async function getAllGesturePacks(): Promise<GesturePack[]> {
  const db = await getDb();
  return db.getAll("packs");
}

/**
 * Saves custom model weights for a label.
 */
export async function saveCustomModel(
  label: string,
  weights: ArrayBuffer,
): Promise<void> {
  const db = await getDb();
  await db.put("models", { label, weights, updatedAt: Date.now() });
}

/**
 * Loads custom model weights for a label.
 */
export async function loadCustomModel(
  label: string,
): Promise<ArrayBuffer | undefined> {
  const db = await getDb();
  const record = await db.get("models", label);
  return record?.weights;
}

/**
 * Lists all custom model labels.
 */
export async function getCustomModelLabels(): Promise<string[]> {
  const db = await getDb();
  const models = await db.getAll("models");
  return models.map((m) => m.label);
}
