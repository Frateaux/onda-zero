import React, { useMemo } from 'react';
import {
  Award,
  BarChart3,
  Clock,
  Flame,
  Printer,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ActionCategory,
  CATEGORY_META,
  HALT_META,
  HaltTrigger,
  OUTCOME_META,
  SessionRecord,
  TimeSlot,
} from '../types';
import { formatDurationHuman } from '../utils/device';

interface Props {
  sessions: SessionRecord[];
  onDeleteSession: (id: string) => void;
  onLoadDemoSessions: () => void;
}

const SLOT_LABELS: Record<TimeSlot, { label: string; hours: string }> = {
  mattina: { label: 'Mattina', hours: '06–12' },
  pomeriggio: { label: 'Pomeriggio', hours: '12–19' },
  sera: { label: 'Sera', hours: '19–23' },
  notte: { label: 'Notte', hours: '23–06' },
};

export const StatsView: React.FC<Props> = ({
  sessions,
  onDeleteSession,
  onLoadDemoSessions,
}) => {
  const analytics = useMemo(() => {
    const total = sessions.length;
    const hedonicSessions = sessions.filter((s) => s.outcome !== 'fame_vera');
    const overcomeCount = sessions.filter(
      (s) => s.outcome === 'superata' || s.outcome === 'meglio'
    ).length;
    const fullSuccessCount = sessions.filter((s) => s.outcome === 'superata').length;
    const realHungerCount = sessions.filter((s) => s.outcome === 'fame_vera').length;
    const totalSurfedSeconds = sessions.reduce((acc, s) => acc + s.surfedSeconds, 0);

    const successPct = total > 0 ? Math.round((overcomeCount / total) * 100) : 0;

    // Fasce orarie
    const slotCounts: Record<TimeSlot, number> = {
      mattina: 0,
      pomeriggio: 0,
      sera: 0,
      notte: 0,
    };
    for (const s of sessions) {
      slotCounts[s.timeSlot] = (slotCounts[s.timeSlot] ?? 0) + 1;
    }
    const maxSlot = Math.max(1, ...Object.values(slotCounts));

    // Categorie
    const catMap: Record<ActionCategory, { total: number; positive: number }> = {
      sensoriale: { total: 0, positive: 0 },
      motorio: { total: 0, positive: 0 },
      manuale: { total: 0, positive: 0 },
      cognitivo: { total: 0, positive: 0 },
    };
    for (const s of sessions) {
      catMap[s.category].total += 1;
      if (s.outcome === 'superata') catMap[s.category].positive += 1;
      else if (s.outcome === 'meglio') catMap[s.category].positive += 0.65;
    }

    const categoryRanking = (Object.keys(catMap) as ActionCategory[])
      .map((cat) => ({
        category: cat,
        total: catMap[cat].total,
        rate:
          catMap[cat].total > 0
            ? Math.round((catMap[cat].positive / catMap[cat].total) * 100)
            : 0,
      }))
      .filter((c) => c.total > 0)
      .sort((a, b) => b.rate - a.rate || b.total - a.total);

    // Top azioni
    const actMap = new Map<
      string,
      { title: string; category: ActionCategory; total: number; positive: number }
    >();
    for (const s of sessions) {
      const cur = actMap.get(s.actionId) ?? {
        title: s.actionTitle,
        category: s.category,
        total: 0,
        positive: 0,
      };
      cur.total += 1;
      if (s.outcome === 'superata') cur.positive += 1;
      else if (s.outcome === 'meglio') cur.positive += 0.65;
      actMap.set(s.actionId, cur);
    }

    const topActions = Array.from(actMap.entries())
      .map(([id, v]) => ({
        id,
        ...v,
        rate: Math.round((v.positive / v.total) * 100),
      }))
      .sort((a, b) => b.positive - a.positive || b.rate - a.rate)
      .slice(0, 5);

    // Trigger HALT
    const haltCounts: Partial<Record<HaltTrigger, number>> = {};
    let haltTotal = 0;
    for (const s of sessions) {
      if (s.haltTrigger) {
        haltCounts[s.haltTrigger] = (haltCounts[s.haltTrigger] ?? 0) + 1;
        haltTotal += 1;
      }
    }
    const haltRanking = (Object.keys(haltCounts) as HaltTrigger[])
      .map((k) => ({
        trigger: k,
        count: haltCounts[k] ?? 0,
        pct: haltTotal > 0 ? Math.round(((haltCounts[k] ?? 0) / haltTotal) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    return {
      total,
      hedonicCount: hedonicSessions.length,
      overcomeCount,
      fullSuccessCount,
      realHungerCount,
      totalSurfedSeconds,
      successPct,
      slotCounts,
      maxSlot,
      categoryRanking,
      topActions,
      haltRanking,
    };
  }, [sessions]);

  if (sessions.length === 0) {
    return (
      <section className="view-section stats-section">
        <div className="empty-state-card">
          <BarChart3 size={36} strokeWidth={1.6} />
          <h2>Il tuo diario è ancora vuoto</h2>
          <p>
            Completa la tua prima pausa nella scheda <strong>Azione</strong> per vedere le fasce
            orarie critiche, i trigger emotivi e le strategie più efficaci per il tuo cervello.
          </p>
          <button
            type="button"
            className="secondary-btn"
            onClick={onLoadDemoSessions}
          >
            <Sparkles size={16} /> Carica dati di esempio per testare i grafici
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="view-section stats-section">
      {/* Intestazione visibile anche nel Report Clinico stampabile */}
      <div className="stats-header-bar">
        <div>
          <h2 className="section-heading">Panoramica & Pattern</h2>
          <p className="section-subtitle print-only">
            Onda Zero — Report riepilogativo per autovalutazione o colloquio nutrizionale/psicologico
            ({new Date().toLocaleDateString('it-IT')})
          </p>
        </div>
        <button
          type="button"
          className="secondary-btn compact-btn no-print"
          onClick={() => window.print()}
        >
          <Printer size={15} /> Report PDF / Stampa
        </button>
      </div>

      {/* KPI Principali */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <span className="kpi-icon">
            <Flame size={18} />
          </span>
          <strong className="kpi-value">{analytics.total}</strong>
          <span className="kpi-label">Attacchi gestiti</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-icon">
            <Award size={18} />
          </span>
          <strong className="kpi-value">{analytics.successPct}%</strong>
          <span className="kpi-label">Onde superate/attenuate</span>
        </div>

        <div className="kpi-card">
          <span className="kpi-icon">
            <Clock size={18} />
          </span>
          <strong className="kpi-value">{formatDurationHuman(analytics.totalSurfedSeconds)}</strong>
          <span className="kpi-label">Tempo surfato</span>
        </div>
      </div>

      {/* Grafico Fasce Orarie Critiche */}
      <div className="panel-card">
        <h3 className="card-heading">Fasce orarie critiche</h3>
        <div className="slots-bars">
          {(['mattina', 'pomeriggio', 'sera', 'notte'] as TimeSlot[]).map((slot) => {
            const count = analytics.slotCounts[slot];
            const widthPct = Math.round((count / analytics.maxSlot) * 100);
            return (
              <div key={slot} className="slot-row">
                <div className="slot-meta">
                  <strong>{SLOT_LABELS[slot].label}</strong>
                  <span>{SLOT_LABELS[slot].hours}</span>
                </div>
                <div className="slot-bar-track">
                  <div
                    className="slot-bar-fill"
                    style={{ width: `${Math.max(count > 0 ? 8 : 0, widthPct)}%` }}
                  />
                </div>
                <span className="slot-count">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Trigger Emotivi HALT */}
      {analytics.haltRanking.length > 0 && (
        <div className="panel-card">
          <h3 className="card-heading"> Inneschi emotivi ricorrenti (HALT)</h3>
          <div className="halt-stats-list">
            {analytics.haltRanking.map((item) => (
              <div key={item.trigger} className="halt-stat-item">
                <span>
                  {HALT_META[item.trigger].emoji} {HALT_META[item.trigger].label}
                </span>
                <strong>
                  {item.count} ({item.pct}%)
                </strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Classifica Categorie & Azioni più efficaci */}
      <div className="two-col-panels">
        <div className="panel-card">
          <h3 className="card-heading">Efficacia per categoria</h3>
          <div className="ranking-list">
            {analytics.categoryRanking.map((c) => (
              <div key={c.category} className="ranking-row">
                <div>
                  <span className={`category-dot cat-${c.category}`} />
                  <strong>{CATEGORY_META[c.category].shortLabel}</strong>
                  <span className="muted-inline"> ({c.total})</span>
                </div>
                <span className="rate-pill">{c.rate}% efficacia</span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel-card">
          <h3 className="card-heading">Le tue azioni migliori</h3>
          <div className="ranking-list">
            {analytics.topActions.map((a) => (
              <div key={a.id} className="ranking-row">
                <div className="truncate-wrap">
                  <strong>{a.title}</strong>
                  <span className="muted-inline"> · {a.total}x</span>
                </div>
                <span className="rate-pill">{a.rate}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Diario Cronologico */}
      <div className="panel-card">
        <div className="diary-header">
          <h3 className="card-heading">Diario cronologico ({sessions.length})</h3>
          <span className="muted-small">
            Fame vera rilevata: {analytics.realHungerCount} volte
          </span>
        </div>

        <div className="diary-list">
          {sessions.slice(0, 40).map((s) => {
            const dt = new Date(s.timestamp);
            const dateFormatted = dt.toLocaleDateString('it-IT', {
              day: '2-digit',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            });
            return (
              <div key={s.id} className="diary-item">
                <div className="diary-main">
                  <div className="diary-title-line">
                    <strong>{s.actionTitle}</strong>
                    <span className={`outcome-tag is-${s.outcome}`}>
                      {OUTCOME_META[s.outcome].badge}
                    </span>
                  </div>
                  <div className="diary-sub-line">
                    <span>{dateFormatted}</span>
                    <span>· {Math.max(1, Math.round(s.surfedSeconds / 60))} min</span>
                    {s.haltTrigger && (
                      <span>
                        · {HALT_META[s.haltTrigger].emoji} {HALT_META[s.haltTrigger].label}
                      </span>
                    )}
                  </div>
                  {s.note && <p className="diary-note">“{s.note}”</p>}
                </div>

                <button
                  type="button"
                  className="icon-delete-btn no-print"
                  onClick={() => onDeleteSession(s.id)}
                  aria-label="Elimina voce dal diario"
                  title="Elimina voce"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <p className="print-only print-credits-footer">
        Generato localmente con <strong>Onda Zero</strong> · Ideato e sviluppato da{' '}
        <strong>Frateaux</strong> (beniamino.boiano@gmail.com)
      </p>
    </section>
  );
};
