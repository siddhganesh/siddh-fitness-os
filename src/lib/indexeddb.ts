import { openDB, type IDBPDatabase } from 'idb';
import type { AppState, WorkoutSession } from '@/types';

const DB_NAME = 'siddh-fitness-os';
const DB_VERSION = 1;
const STATE_STORE = 'app_state';
const DRAFT_STORE = 'workout_drafts';

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDB() {
  if (typeof window === 'undefined' || !('indexedDB' in window)) return null;
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STATE_STORE)) {
          db.createObjectStore(STATE_STORE);
        }
        if (!db.objectStoreNames.contains(DRAFT_STORE)) {
          db.createObjectStore(DRAFT_STORE);
        }
      },
    });
  }
  return dbPromise;
}

export async function loadPersistedState(): Promise<AppState | null> {
  try {
    const db = getDB();
    if (!db) return null;
    const result = await (await db).get(STATE_STORE, 'main');
    return (result as AppState) ?? null;
  } catch {
    return null;
  }
}

export async function savePersistedState(state: AppState): Promise<void> {
  try {
    const db = getDB();
    if (!db) return;
    await (await db).put(STATE_STORE, state, 'main');
  } catch {
    // Fallback silent if quota exceeded or private mode restricts IndexedDB
  }
}

export async function saveWorkoutDraft(session: WorkoutSession | null): Promise<void> {
  try {
    const db = getDB();
    if (!db) return;
    const instance = await db;
    if (!session) {
      await instance.delete(DRAFT_STORE, 'active');
    } else {
      await instance.put(DRAFT_STORE, session, 'active');
    }
  } catch {
    // Ignore IDB errors gracefully
  }
}

export async function loadWorkoutDraft(): Promise<WorkoutSession | null> {
  try {
    const db = getDB();
    if (!db) return null;
    const draft = await (await db).get(DRAFT_STORE, 'active');
    return (draft as WorkoutSession) ?? null;
  } catch {
    return null;
  }
}
