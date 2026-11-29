export type ActionContext = 'casa' | 'lavoro' | 'sera';
export type ContextFilter = 'tutti' | ActionContext;

export type ActionCategory = 'sensoriale' | 'motorio' | 'manuale' | 'cognitivo';

export type InteractiveGuideType = 'breath-478' | 'urge-wave' | 'grounding-54321' | 'countdown-100-7';

export interface ActionItem {
  id: string;
  code?: number; // 1..64 for built-in catalog
  title: string;
  instruction: string;
  category: ActionCategory;
  contexts: ActionContext[];
  durationMinutes: number;
  isCustom?: boolean;
  guideType?: InteractiveGuideType;
}

export type SessionOutcome = 'superata' | 'meglio' | 'fame_vera';

export type HaltTrigger = 'stress' | 'noia' | 'stanchezza' | 'solitudine' | 'abitudine';

export type TimeSlot = 'mattina' | 'pomeriggio' | 'sera' | 'notte';

export interface SessionRecord {
  id: string;
  actionId: string;
  actionTitle: string;
  category: ActionCategory;
  contextSelected: ContextFilter;
  timestamp: number; // epoch ms
  timeSlot: TimeSlot;
  plannedSeconds: number;
  surfedSeconds: number;
  outcome: SessionOutcome;
  haltTrigger?: HaltTrigger;
  note?: string;
}

export type ThemePreference = 'auto' | 'light' | 'dark-amber';

export type AmbientSoundType = 'none' | 'ocean' | 'warm-noise';

export interface UserPreferences {
  theme: ThemePreference;
  quickThreeMinOnly: boolean;
  hapticsEnabled: boolean;
  chimeEnabled: boolean;
  ambientSound: AmbientSoundType;
  mutedActionIds: string[];
  autoContextByHour: boolean;
}

export interface AppStateData {
  version: number;
  sessions: SessionRecord[];
  customActions: ActionItem[];
  recentActionIds: string[];
  preferences: UserPreferences;
}

export const CATEGORY_META: Record<
  ActionCategory,
  { label: string; shortLabel: string; description: string; badgeColor: string }
> = {
  sensoriale: {
    label: 'Reset Sensoriale',
    shortLabel: 'Sensoriale',
    description: 'Interrompe lo stimolo orale o cambia lo stato fisiologico con sensi forti a zero calorie.',
    badgeColor: 'var(--cat-sensoriale)',
  },
  motorio: {
    label: 'Scarico Motorio',
    shortLabel: 'Motorio',
    description: 'Mobilita energia fisica, abbassa il cortisolo e attiva endorfine naturali.',
    badgeColor: 'var(--cat-motorio)',
  },
  manuale: {
    label: 'Impegno Manuale',
    shortLabel: 'Manuale',
    description: 'Occupa entrambe le mani in micro-compiti concreti incompatibili con gli snack.',
    badgeColor: 'var(--cat-manuale)',
  },
  cognitivo: {
    label: 'Deviazione Cognitiva',
    shortLabel: 'Cognitivo',
    description: 'Sposta il focus della corteccia prefrontale e lascia scendere il picco della grelina.',
    badgeColor: 'var(--cat-cognitivo)',
  },
};

export const CONTEXT_META: Record<ContextFilter, { label: string; shortLabel: string }> = {
  tutti: { label: 'Tutti i contesti', shortLabel: 'Tutti' },
  casa: { label: 'A casa', shortLabel: 'A casa' },
  lavoro: { label: 'Al lavoro / Fuori', shortLabel: 'Lavoro / Fuori' },
  sera: { label: 'Sera / Relax', shortLabel: 'Sera / Relax' },
};

export const HALT_META: Record<HaltTrigger, { label: string; emoji: string }> = {
  stress: { label: 'Stress / Tensione', emoji: '⚡' },
  noia: { label: 'Noia / Vuoto', emoji: '🌫️' },
  stanchezza: { label: 'Stanchezza', emoji: '🔋' },
  solitudine: { label: 'Bisogno di conforto', emoji: '🫂' },
  abitudine: { label: 'Automatismo / Vista cibo', emoji: '🔁' },
};

export const OUTCOME_META: Record<SessionOutcome, { label: string; badge: string }> = {
  superata: { label: 'Sì, onda superata', badge: 'Superata' },
  meglio: { label: "Un po' meglio", badge: 'Attenuata' },
  fame_vera: { label: 'No, era fame vera', badge: 'Fame vera' },
};
