import {
  ActionCategory,
  ActionContext,
  ActionItem,
  AmbientSoundType,
  AppStateData,
  ContextFilter,
  HaltTrigger,
  SessionOutcome,
  SessionRecord,
  ThemePreference,
  TimeSlot,
  UserPreferences,
} from '../types';
import { getTimeSlot } from '../engine/selector';

const DB_NAME = 'onda_zero_db';
const DB_VERSION = 1;
const STORE_NAME = 'app_state';
const STATE_KEY = 'main';
const LS_FALLBACK_KEY = 'onda_zero_state_v1';
export const CURRENT_SCHEMA_VERSION = 1;

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'auto',
  quickThreeMinOnly: false,
  hapticsEnabled: true,
  chimeEnabled: true,
  ambientSound: 'none',
  mutedActionIds: [],
  autoContextByHour: true,
};

export function createEmptyState(): AppStateData {
  return {
    version: CURRENT_SCHEMA_VERSION,
    sessions: [],
    customActions: [],
    recentActionIds: [],
    preferences: { ...DEFAULT_PREFERENCES },
  };
}

const VALID_CATEGORIES = new Set<ActionCategory>(['sensoriale', 'motorio', 'manuale', 'cognitivo']);
const VALID_CONTEXTS = new Set<ActionContext>(['casa', 'lavoro', 'sera']);
const VALID_CONTEXT_FILTERS = new Set<ContextFilter>(['tutti', 'casa', 'lavoro', 'sera']);
const VALID_OUTCOMES = new Set<SessionOutcome>(['superata', 'meglio', 'fame_vera']);
const VALID_HALT = new Set<HaltTrigger>(['stress', 'noia', 'stanchezza', 'solitudine', 'abitudine']);
const VALID_SLOTS = new Set<TimeSlot>(['mattina', 'pomeriggio', 'sera', 'notte']);
const VALID_THEMES = new Set<ThemePreference>(['auto', 'light', 'dark-amber']);
const VALID_SOUNDS = new Set<AmbientSoundType>(['none', 'ocean', 'warm-noise']);

/**
 * Validazione rigorosa e normalizzazione difensiva (per caricamento da disco o import JSON).
 */
export function validateAndNormalizeState(raw: unknown): AppStateData {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Formato file non valido: atteso un oggetto JSON.');
  }
  const obj = raw as Record<string, unknown>;

  const rawSessions = Array.isArray(obj.sessions) ? obj.sessions : [];
  const sessions: SessionRecord[] = [];
  for (const item of rawSessions) {
    if (!item || typeof item !== 'object') continue;
    const s = item as Record<string, unknown>;
    if (typeof s.id !== 'string' || typeof s.actionId !== 'string' || typeof s.actionTitle !== 'string') {
      continue;
    }
    const category = VALID_CATEGORIES.has(s.category as ActionCategory)
      ? (s.category as ActionCategory)
      : 'cognitivo';
    const outcome = VALID_OUTCOMES.has(s.outcome as SessionOutcome)
      ? (s.outcome as SessionOutcome)
      : 'meglio';
    const timestamp = typeof s.timestamp === 'number' && Number.isFinite(s.timestamp) ? s.timestamp : Date.now();
    const timeSlot = VALID_SLOTS.has(s.timeSlot as TimeSlot)
      ? (s.timeSlot as TimeSlot)
      : getTimeSlot(new Date(timestamp));
    const contextSelected = VALID_CONTEXT_FILTERS.has(s.contextSelected as ContextFilter)
      ? (s.contextSelected as ContextFilter)
      : 'tutti';
    const plannedSeconds =
      typeof s.plannedSeconds === 'number' && s.plannedSeconds > 0 ? Math.round(s.plannedSeconds) : 180;
    const surfedSeconds =
      typeof s.surfedSeconds === 'number' && s.surfedSeconds >= 0 ? Math.round(s.surfedSeconds) : 0;
    const haltTrigger = VALID_HALT.has(s.haltTrigger as HaltTrigger)
      ? (s.haltTrigger as HaltTrigger)
      : undefined;
    const note = typeof s.note === 'string' ? s.note.slice(0, 280) : undefined;

    sessions.push({
      id: s.id,
      actionId: s.actionId,
      actionTitle: s.actionTitle.slice(0, 120),
      category,
      contextSelected,
      timestamp,
      timeSlot,
      plannedSeconds,
      surfedSeconds,
      outcome,
      haltTrigger,
      note,
    });
  }

  sessions.sort((a, b) => b.timestamp - a.timestamp);

  const rawCustom = Array.isArray(obj.customActions) ? obj.customActions : [];
  const customActions: ActionItem[] = [];
  for (const item of rawCustom) {
    if (!item || typeof item !== 'object') continue;
    const c = item as Record<string, unknown>;
    if (typeof c.id !== 'string' || typeof c.title !== 'string' || typeof c.instruction !== 'string') {
      continue;
    }
    const category = VALID_CATEGORIES.has(c.category as ActionCategory)
      ? (c.category as ActionCategory)
      : 'manuale';
    const rawContexts = Array.isArray(c.contexts) ? c.contexts : [];
    const contexts = rawContexts.filter((ctx): ctx is ActionContext =>
      VALID_CONTEXTS.has(ctx as ActionContext)
    );
    const durationMinutes =
      typeof c.durationMinutes === 'number' && c.durationMinutes >= 1 && c.durationMinutes <= 60
        ? Math.round(c.durationMinutes)
        : 4;

    customActions.push({
      id: c.id,
      title: c.title.trim().slice(0, 80),
      instruction: c.instruction.trim().slice(0, 300),
      category,
      contexts: contexts.length > 0 ? contexts : ['casa', 'lavoro', 'sera'],
      durationMinutes,
      isCustom: true,
    });
  }

  const recentActionIds = Array.isArray(obj.recentActionIds)
    ? obj.recentActionIds.filter((x): x is string => typeof x === 'string').slice(0, 10)
    : [];

  const rawPrefs =
    obj.preferences && typeof obj.preferences === 'object'
      ? (obj.preferences as Record<string, unknown>)
      : {};

  const preferences: UserPreferences = {
    theme: VALID_THEMES.has(rawPrefs.theme as ThemePreference)
      ? (rawPrefs.theme as ThemePreference)
      : DEFAULT_PREFERENCES.theme,
    quickThreeMinOnly:
      typeof rawPrefs.quickThreeMinOnly === 'boolean'
        ? rawPrefs.quickThreeMinOnly
        : DEFAULT_PREFERENCES.quickThreeMinOnly,
    hapticsEnabled:
      typeof rawPrefs.hapticsEnabled === 'boolean'
        ? rawPrefs.hapticsEnabled
        : DEFAULT_PREFERENCES.hapticsEnabled,
    chimeEnabled:
      typeof rawPrefs.chimeEnabled === 'boolean'
        ? rawPrefs.chimeEnabled
        : DEFAULT_PREFERENCES.chimeEnabled,
    ambientSound: VALID_SOUNDS.has(rawPrefs.ambientSound as AmbientSoundType)
      ? (rawPrefs.ambientSound as AmbientSoundType)
      : DEFAULT_PREFERENCES.ambientSound,
    mutedActionIds: Array.isArray(rawPrefs.mutedActionIds)
      ? rawPrefs.mutedActionIds.filter((x): x is string => typeof x === 'string')
      : [],
    autoContextByHour:
      typeof rawPrefs.autoContextByHour === 'boolean'
        ? rawPrefs.autoContextByHour
        : DEFAULT_PREFERENCES.autoContextByHour,
  };

  return {
    version: CURRENT_SCHEMA_VERSION,
    sessions,
    customActions,
    recentActionIds,
    preferences,
  };
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB non supportato'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Errore apertura IndexedDB'));
  });
}

export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.persist) {
      const already = await navigator.storage.persisted();
      if (already) return true;
      return await navigator.storage.persist();
    }
  } catch {
    // Ignora su browser che non supportano StorageManager
  }
  return false;
}

export async function loadAppState(): Promise<AppStateData> {
  // Prova prima IndexedDB
  try {
    const db = await openDatabase();
    const fromIdb = await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get(STATE_KEY);
      getReq.onsuccess = () => resolve(getReq.result);
      getReq.onerror = () => reject(getReq.error);
    });
    db.close();
    if (fromIdb) {
      return validateAndNormalizeState(fromIdb);
    }
  } catch {
    // Fallback su localStorage
  }

  try {
    if (typeof localStorage !== 'undefined') {
      const rawStr = localStorage.getItem(LS_FALLBACK_KEY);
      if (rawStr) {
        const parsed = JSON.parse(rawStr);
        const normalized = validateAndNormalizeState(parsed);
        // Migra silenziosamente in IndexedDB
        void saveAppState(normalized);
        return normalized;
      }
    }
  } catch {
    // Se corrotto o assente, riparte da stato pulito
  }

  return createEmptyState();
}

export async function saveAppState(state: AppStateData): Promise<void> {
  // Mirror immediato in localStorage per caricamento sincrono di emergenza
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(state));
    }
  } catch {
    // Quota localStorage superata: IndexedDB resta la fonte primaria
  }

  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(state, STATE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Fallback già salvato in localStorage
  }
}
