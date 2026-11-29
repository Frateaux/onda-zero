import { describe, expect, it } from 'vitest';
import { BUILTIN_ACTIONS } from '../data/catalog';
import {
  computeActionWeight,
  findBestAnchorAction,
  selectWeightedAction,
} from '../engine/selector';
import { validateAndNormalizeState } from '../storage/db';
import { SessionRecord } from '../types';

describe('Onda Zero — Catalogo & Motore Ponderato', () => {
  it('contiene esattamente 64 azioni bilanciate in 4 categorie da 16', () => {
    expect(BUILTIN_ACTIONS).toHaveLength(64);
    const byCat = {
      sensoriale: BUILTIN_ACTIONS.filter((a) => a.category === 'sensoriale').length,
      motorio: BUILTIN_ACTIONS.filter((a) => a.category === 'motorio').length,
      manuale: BUILTIN_ACTIONS.filter((a) => a.category === 'manuale').length,
      cognitivo: BUILTIN_ACTIONS.filter((a) => a.category === 'cognitivo').length,
    };
    expect(byCat).toEqual({
      sensoriale: 16,
      motorio: 16,
      manuale: 16,
      cognitivo: 16,
    });
  });

  it('assegna il bonus esplorazione 1.15x alle azioni mai provate e premia le azioni efficaci', () => {
    const target = BUILTIN_ACTIONS[0];
    const now = Date.now();
    const untried = computeActionWeight(target, [], 'casa', 'sera', now);
    expect(untried.weight).toBe(1.15);

    const positiveSessions: SessionRecord[] = [1, 2, 3].map((i) => ({
      id: `s-${i}`,
      actionId: target.id,
      actionTitle: target.title,
      category: target.category,
      contextSelected: 'casa',
      timestamp: now - i * 3600_000,
      timeSlot: 'sera',
      plannedSeconds: 180,
      surfedSeconds: 180,
      outcome: 'superata',
    }));

    const proven = computeActionWeight(target, positiveSessions, 'casa', 'sera', now);
    expect(proven.weight).toBeGreaterThanOrEqual(1.75);
  });

  it('rispetta il cooldown anti-ripetizione (ultime 3 azioni) e il reroll (excludeActionId)', () => {
    const recent = ['act-01', 'act-02', 'act-03'];
    const current = 'act-04';

    for (let i = 0; i < 40; i++) {
      const res = selectWeightedAction({
        actions: BUILTIN_ACTIONS,
        sessions: [],
        contextFilter: 'lavoro',
        recentActionIds: recent,
        mutedActionIds: ['act-05'],
        excludeActionId: current,
        maxDurationMinutes: 3,
      });

      expect(res.action).not.toBeNull();
      expect(recent).not.toContain(res.action!.id);
      expect(res.action!.id).not.toBe(current);
      expect(res.action!.id).not.toBe('act-05');
      expect(res.action!.contexts).toContain('lavoro');
      expect(res.action!.durationMinutes).toBeLessThanOrEqual(3);
    }
  });

  it('individua correttamente La mia Ancora personale', () => {
    const sessions: SessionRecord[] = [
      {
        id: '1',
        actionId: 'act-10',
        actionTitle: 'Crema mani e massaggio',
        category: 'sensoriale',
        contextSelected: 'lavoro',
        timestamp: Date.now(),
        timeSlot: 'pomeriggio',
        plannedSeconds: 180,
        surfedSeconds: 180,
        outcome: 'superata',
      },
      {
        id: '2',
        actionId: 'act-10',
        actionTitle: 'Crema mani e massaggio',
        category: 'sensoriale',
        contextSelected: 'lavoro',
        timestamp: Date.now() - 10000,
        timeSlot: 'pomeriggio',
        plannedSeconds: 180,
        surfedSeconds: 180,
        outcome: 'superata',
      },
    ];

    const anchor = findBestAnchorAction(BUILTIN_ACTIONS, sessions, 'lavoro', []);
    expect(anchor.isPersonalBest).toBe(true);
    expect(anchor.action.id).toBe('act-10');
  });

  it('valida e sanitizza file JSON di backup malformati senza crash', () => {
    const normalized = validateAndNormalizeState({
      version: 1,
      sessions: [
        {
          id: 'ok-1',
          actionId: 'act-49',
          actionTitle: 'Respirazione 4-7-8',
          category: 'cognitivo',
          outcome: 'superata',
          timestamp: 1700000000000,
          surfedSeconds: 180,
        },
        { invalidItem: true },
      ],
      customActions: [
        {
          id: 'cust-1',
          title: 'Tisana allo zenzero',
          instruction: 'Bevi a piccoli sorsi',
          category: 'sensoriale',
          contexts: ['casa'],
          durationMinutes: 6,
        },
      ],
      preferences: { theme: 'dark-amber', quickThreeMinOnly: true },
    });

    expect(normalized.sessions).toHaveLength(1);
    expect(normalized.customActions).toHaveLength(1);
    expect(normalized.preferences.theme).toBe('dark-amber');
    expect(normalized.preferences.quickThreeMinOnly).toBe(true);
  });
});
