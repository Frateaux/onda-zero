import {
  ActionContext,
  ActionItem,
  ContextFilter,
  SessionRecord,
  TimeSlot,
} from '../types';

export function getTimeSlot(date: Date = new Date()): TimeSlot {
  const h = date.getHours();
  if (h >= 6 && h < 12) return 'mattina';
  if (h >= 12 && h < 19) return 'pomeriggio';
  if (h >= 19 && h < 23) return 'sera';
  return 'notte';
}

export function suggestContextForDate(date: Date = new Date()): ContextFilter {
  const h = date.getHours();
  const day = date.getDay(); // 0 = Sun, 6 = Sat
  const isWeekday = day >= 1 && day <= 5;

  if (h >= 20 || h < 6) {
    return 'sera';
  }
  if (isWeekday && h >= 9 && h < 18) {
    return 'lavoro';
  }
  return 'casa';
}

export interface WeightBreakdown {
  actionId: string;
  weight: number;
  trials: number;
  successRate: number;
}

/**
 * Calcola il peso adattivo W (Contextual Bandit con decadimento temporale):
 * - Azioni mai provate ricevono il bonus di esplorazione 1.15x
 * - Sessioni nello stesso contesto o fascia oraria pesano di più (1.35x)
 * - Decadimento esponenziale dolce: dimezzamento ogni 45 giorni
 * - Range finale confinato tra 0.55x e 1.85x
 */
export function computeActionWeight(
  action: ActionItem,
  sessions: SessionRecord[],
  contextFilter: ContextFilter,
  currentSlot: TimeSlot,
  nowMs: number = Date.now()
): WeightBreakdown {
  const actionSessions = sessions.filter((s) => s.actionId === action.id);

  if (actionSessions.length === 0) {
    return {
      actionId: action.id,
      weight: 1.15,
      trials: 0,
      successRate: 0,
    };
  }

  const HALF_LIFE_MS = 45 * 24 * 60 * 60 * 1000;
  let weightedSuccessSum = 0;
  let relevanceSum = 0;
  let rawPositive = 0;

  for (const s of actionSessions) {
    const ageMs = Math.max(0, nowMs - s.timestamp);
    const decay = Math.pow(0.5, ageMs / HALF_LIFE_MS);

    let contextBoost = 1.0;
    if (contextFilter !== 'tutti' && s.contextSelected === contextFilter) {
      contextBoost += 0.25;
    }
    if (s.timeSlot === currentSlot) {
      contextBoost += 0.15;
    }

    const relevance = decay * contextBoost;
    let score = 0.45; // 'fame_vera' è neutra/leggera: non punisce severamente l'azione
    if (s.outcome === 'superata') {
      score = 1.0;
      rawPositive += 1;
    } else if (s.outcome === 'meglio') {
      score = 0.7;
      rawPositive += 0.65;
    }

    weightedSuccessSum += score * relevance;
    relevanceSum += relevance;
  }

  const normalizedScore = relevanceSum > 0 ? weightedSuccessSum / relevanceSum : 0.5;
  // Mappa normalizedScore [0.45 .. 1.0] in moltiplicatore [0.65 .. 1.80]
  const confidence = Math.min(1, actionSessions.length / 3);
  const targetWeight = 0.65 + ((normalizedScore - 0.45) / 0.55) * 1.15;
  const blendedWeight = 1.0 * (1 - confidence) + targetWeight * confidence;
  const clampedWeight = Math.max(0.55, Math.min(1.85, Number(blendedWeight.toFixed(3))));

  return {
    actionId: action.id,
    weight: clampedWeight,
    trials: actionSessions.length,
    successRate: Math.round((rawPositive / actionSessions.length) * 100),
  };
}

export interface SelectionOptions {
  actions: ActionItem[];
  sessions: SessionRecord[];
  contextFilter: ContextFilter;
  recentActionIds: string[];
  mutedActionIds: string[];
  excludeActionId?: string;
  maxDurationMinutes?: number;
  now?: Date;
  rng?: () => number;
}

export interface SelectionResult {
  action: ActionItem | null;
  weight: number;
  poolSize: number;
  relaxedFilterUsed: boolean;
}

export function filterEligibleActions(
  actions: ActionItem[],
  contextFilter: ContextFilter,
  mutedActionIds: string[],
  maxDurationMinutes?: number
): ActionItem[] {
  const mutedSet = new Set(mutedActionIds);
  return actions.filter((a) => {
    if (mutedSet.has(a.id)) return false;
    if (contextFilter !== 'tutti' && !a.contexts.includes(contextFilter as ActionContext)) {
      return false;
    }
    if (maxDurationMinutes && a.durationMinutes > maxDurationMinutes) {
      return false;
    }
    return true;
  });
}

export function selectWeightedAction(opts: SelectionOptions): SelectionResult {
  const {
    actions,
    sessions,
    contextFilter,
    recentActionIds,
    mutedActionIds,
    excludeActionId,
    maxDurationMinutes,
    now = new Date(),
    rng = Math.random,
  } = opts;

  let relaxedFilterUsed = false;
  let eligible = filterEligibleActions(actions, contextFilter, mutedActionIds, maxDurationMinutes);

  // Se il filtro "solo <= 3 min" svuota completamente il pool, rilassa solo il limite durata
  if (eligible.length === 0 && maxDurationMinutes) {
    eligible = filterEligibleActions(actions, contextFilter, mutedActionIds, undefined);
    relaxedFilterUsed = true;
  }

  // Se l'utente ha silenziato tutto nel contesto, usa tutte le non silenziate o l'intero catalogo
  if (eligible.length === 0) {
    eligible = actions.filter((a) => !mutedActionIds.includes(a.id));
    relaxedFilterUsed = true;
  }
  if (eligible.length === 0) {
    eligible = [...actions];
    relaxedFilterUsed = true;
  }
  if (eligible.length === 0) {
    return { action: null, weight: 1, poolSize: 0, relaxedFilterUsed };
  }

  const cooldownIds = new Set(recentActionIds.slice(0, 3));
  if (excludeActionId) cooldownIds.add(excludeActionId);

  let candidates = eligible.filter((a) => !cooldownIds.has(a.id));

  // Fallback progressivo se il pool è molto piccolo (es. <= 3 elementi)
  if (candidates.length === 0 && excludeActionId) {
    candidates = eligible.filter((a) => a.id !== excludeActionId);
  }
  if (candidates.length === 0) {
    candidates = eligible;
  }

  const slot = getTimeSlot(now);
  const nowMs = now.getTime();
  const weighted = candidates.map((item) => ({
    item,
    meta: computeActionWeight(item, sessions, contextFilter, slot, nowMs),
  }));

  const totalWeight = weighted.reduce((acc, w) => acc + w.meta.weight, 0);
  let threshold = rng() * totalWeight;

  for (const entry of weighted) {
    threshold -= entry.meta.weight;
    if (threshold <= 0) {
      return {
        action: entry.item,
        weight: entry.meta.weight,
        poolSize: eligible.length,
        relaxedFilterUsed,
      };
    }
  }

  const last = weighted[weighted.length - 1];
  return {
    action: last.item,
    weight: last.meta.weight,
    poolSize: eligible.length,
    relaxedFilterUsed,
  };
}

/**
 * Restituisce "La mia Ancora": l'azione con il miglior tasso di successo
 * compatibile col contesto corrente (oppure un classico ad altissima efficacia immediata).
 */
export function findBestAnchorAction(
  actions: ActionItem[],
  sessions: SessionRecord[],
  contextFilter: ContextFilter,
  mutedActionIds: string[]
): { action: ActionItem; isPersonalBest: boolean; successCount: number } {
  const eligible = filterEligibleActions(actions, contextFilter, mutedActionIds);
  const pool = eligible.length > 0 ? eligible : actions;

  const stats = new Map<string, { score: number; successCount: number; total: number }>();
  for (const s of sessions) {
    const cur = stats.get(s.actionId) ?? { score: 0, successCount: 0, total: 0 };
    cur.total += 1;
    if (s.outcome === 'superata') {
      cur.score += 1.0;
      cur.successCount += 1;
    } else if (s.outcome === 'meglio') {
      cur.score += 0.6;
      cur.successCount += 1;
    }
    stats.set(s.actionId, cur);
  }

  let bestAction: ActionItem | null = null;
  let bestRank = -1;
  let bestSuccessCount = 0;

  for (const act of pool) {
    const st = stats.get(act.id);
    if (!st || st.successCount === 0) continue;
    // Bayesian smoothing per premiare azioni sia efficaci che confermate più volte
    const smoothedRank = (st.score + 0.8) / (st.total + 1.2) + Math.min(0.25, st.successCount * 0.04);
    if (smoothedRank > bestRank) {
      bestRank = smoothedRank;
      bestAction = act;
      bestSuccessCount = st.successCount;
    }
  }

  if (bestAction) {
    return { action: bestAction, isPersonalBest: true, successCount: bestSuccessCount };
  }

  // Default clinico immediato: Respirazione 4-7-8 (act-49) o Acqua frizzante fredda (act-02)
  const fallback =
    pool.find((a) => a.id === 'act-49') ?? pool.find((a) => a.id === 'act-02') ?? pool[0];
  return { action: fallback, isPersonalBest: false, successCount: 0 };
}
