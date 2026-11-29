import React, { useEffect, useRef, useState } from 'react';
import {
  Anchor,
  Apple,
  CheckCircle2,
  Clock,
  Pause,
  Play,
  RefreshCw,
  Sparkles,
  Volume2,
  VolumeX,
  Waves,
  Zap,
} from 'lucide-react';
import {
  ActionItem,
  AmbientSoundType,
  CATEGORY_META,
  CONTEXT_META,
  ContextFilter,
  HALT_META,
  HaltTrigger,
  SessionOutcome,
  SessionRecord,
  UserPreferences,
} from '../types';
import {
  findBestAnchorAction,
  getTimeSlot,
  selectWeightedAction,
} from '../engine/selector';
import { ambientAudio, playCompletionChime } from '../utils/audio';
import { formatTimeMMSS, screenWakeLock, triggerHaptic } from '../utils/device';
import { InteractiveGuide } from './InteractiveGuide';
import { AppleTestModal } from './AppleTestModal';

interface Props {
  allActions: ActionItem[];
  sessions: SessionRecord[];
  recentActionIds: string[];
  contextFilter: ContextFilter;
  onChangeContext: (ctx: ContextFilter) => void;
  preferences: UserPreferences;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onRecordActionDrawn: (actionId: string) => void;
  onCompleteSession: (record: Omit<SessionRecord, 'id'>) => void;
  autoStartSignal: number;
}

type CardStage = 'idle' | 'active' | 'checkin';

export const ActionView: React.FC<Props> = ({
  allActions,
  sessions,
  recentActionIds,
  contextFilter,
  onChangeContext,
  preferences,
  onUpdatePreferences,
  onRecordActionDrawn,
  onCompleteSession,
  autoStartSignal,
}) => {
  const [stage, setStage] = useState<CardStage>('idle');
  const [currentAction, setCurrentAction] = useState<ActionItem | null>(null);
  const [currentWeight, setCurrentWeight] = useState<number>(1.0);
  const [totalSeconds, setTotalSeconds] = useState<number>(180);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(180);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [wakeLockActive, setWakeLockActive] = useState<boolean>(false);

  const [selectedHalt, setSelectedHalt] = useState<HaltTrigger | undefined>(undefined);
  const [note, setNote] = useState<string>('');
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);
  const [appleModalOpen, setAppleModalOpen] = useState<boolean>(false);

  const timerRef = useRef<number | null>(null);
  const lastAutoStartHandled = useRef<number>(0);

  const stopTimerAndResources = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsRunning(false);
    ambientAudio.stop();
    void screenWakeLock.release();
    setWakeLockActive(false);
  };

  useEffect(() => {
    return () => {
      stopTimerAndResources();
    };
  }, []);

  const launchAction = (item: ActionItem, weight: number, autoPlayTimer = false) => {
    stopTimerAndResources();
    const secs = item.durationMinutes * 60;
    setCurrentAction(item);
    setCurrentWeight(weight);
    setTotalSeconds(secs);
    setRemainingSeconds(secs);
    setSelectedHalt(undefined);
    setNote('');
    setFeedbackBanner(null);
    setStage('active');
    onRecordActionDrawn(item.id);
    triggerHaptic(preferences.hapticsEnabled, 30);

    if (autoPlayTimer) {
      setIsRunning(true);
      if (preferences.ambientSound !== 'none') {
        ambientAudio.start(preferences.ambientSound);
      }
      void screenWakeLock.acquire().then(setWakeLockActive);
    }
  };

  const handleDrawRandom = (excludeId?: string) => {
    const result = selectWeightedAction({
      actions: allActions,
      sessions,
      contextFilter,
      recentActionIds,
      mutedActionIds: preferences.mutedActionIds,
      excludeActionId: excludeId,
      maxDurationMinutes: preferences.quickThreeMinOnly ? 3 : undefined,
    });

    if (result.action) {
      launchAction(result.action, result.weight, false);
    }
  };

  const handleLaunchAnchor = () => {
    const anchor = findBestAnchorAction(
      allActions,
      sessions,
      contextFilter,
      preferences.mutedActionIds
    );
    launchAction(anchor.action, 1.8, false);
  };

  // Gestisce l'avvio immediato da scorciatoie PWA (?autostart=1)
  useEffect(() => {
    if (autoStartSignal > 0 && autoStartSignal !== lastAutoStartHandled.current && allActions.length > 0) {
      lastAutoStartHandled.current = autoStartSignal;
      handleDrawRandom();
    }
  }, [autoStartSignal, allActions.length]);

  // Loop del conto alla rovescia
  useEffect(() => {
    if (!isRunning) {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    timerRef.current = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          if (timerRef.current !== null) {
            window.clearInterval(timerRef.current);
            timerRef.current = null;
          }
          setIsRunning(false);
          ambientAudio.stop();
          void screenWakeLock.release();
          setWakeLockActive(false);

          if (preferences.chimeEnabled) {
            playCompletionChime();
          }
          triggerHaptic(preferences.hapticsEnabled, [80, 60, 120]);
          setStage('checkin');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isRunning, preferences.chimeEnabled, preferences.hapticsEnabled]);

  const togglePlayPause = () => {
    triggerHaptic(preferences.hapticsEnabled, 25);
    if (isRunning) {
      setIsRunning(false);
      ambientAudio.stop();
      void screenWakeLock.release();
      setWakeLockActive(false);
    } else {
      setIsRunning(true);
      if (preferences.ambientSound !== 'none') {
        ambientAudio.start(preferences.ambientSound);
      }
      void screenWakeLock.acquire().then(setWakeLockActive);
    }
  };

  const handleFinishEarly = () => {
    stopTimerAndResources();
    triggerHaptic(preferences.hapticsEnabled, 35);
    setStage('checkin');
  };

  const handleAmbientCycle = () => {
    const order: AmbientSoundType[] = ['none', 'ocean', 'warm-noise'];
    const next = order[(order.indexOf(preferences.ambientSound) + 1) % order.length];
    onUpdatePreferences({ ambientSound: next });
    if (isRunning) {
      ambientAudio.start(next);
    }
  };

  const handleSaveOutcome = (outcome: SessionOutcome) => {
    if (!currentAction) return;
    const surfed = Math.max(5, totalSeconds - remainingSeconds);
    const now = new Date();

    onCompleteSession({
      actionId: currentAction.id,
      actionTitle: currentAction.title,
      category: currentAction.category,
      contextSelected: contextFilter,
      timestamp: now.getTime(),
      timeSlot: getTimeSlot(now),
      plannedSeconds: totalSeconds,
      surfedSeconds: surfed,
      outcome,
      haltTrigger: selectedHalt,
      note: note.trim() ? note.trim() : undefined,
    });

    triggerHaptic(preferences.hapticsEnabled, [30, 50]);

    if (outcome === 'superata') {
      setFeedbackBanner('Onda superata! Il tuo cervello ha appena rinforzato un nuovo circuito sano.');
    } else if (outcome === 'meglio') {
      setFeedbackBanner("Ottimo passo: anche attenuare il picco riduce l'automatismo.");
    } else {
      setFeedbackBanner(
        'Hai fatto bene ad ascoltarti: se è fame fisica reale, concediti uno spuntino nutriente con calma.'
      );
    }

    setCurrentAction(null);
    setStage('idle');
  };

  const anchorPreview = findBestAnchorAction(
    allActions,
    sessions,
    contextFilter,
    preferences.mutedActionIds
  );

  // Calcoli SVG cerchio
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
  const strokeDashoffset = circumference * (1 - progressRatio);
  const elapsedSeconds = totalSeconds - remainingSeconds;

  const ambientLabel =
    preferences.ambientSound === 'ocean'
      ? 'Onda marina'
      : preferences.ambientSound === 'warm-noise'
      ? 'Suono caldo'
      : 'Audio off';

  return (
    <section className="view-section action-section">
      {/* Selettore rapido del Contesto */}
      <div className="context-bar" role="group" aria-label="Dove ti trovi adesso?">
        {(['tutti', 'casa', 'lavoro', 'sera'] as ContextFilter[]).map((ctx) => (
          <button
            key={ctx}
            type="button"
            className={`context-pill ${contextFilter === ctx ? 'is-active' : ''}`}
            onClick={() => onChangeContext(ctx)}
          >
            {CONTEXT_META[ctx].shortLabel}
          </button>
        ))}
      </div>

      {/* Filtri rapidi a 1 tap */}
      <div className="quick-toggles-row">
        <button
          type="button"
          className={`chip-toggle ${preferences.quickThreeMinOnly ? 'is-on' : ''}`}
          onClick={() =>
            onUpdatePreferences({ quickThreeMinOnly: !preferences.quickThreeMinOnly })
          }
          title="Mostra solo micro-azioni da 2 o 3 minuti"
        >
          <Zap size={14} />
          <span>Ho solo 3 min</span>
        </button>

        <button
          type="button"
          className="chip-toggle"
          onClick={() => setAppleModalOpen(true)}
        >
          <Apple size={14} />
          <span>È fame vera?</span>
        </button>
      </div>

      {feedbackBanner && stage === 'idle' && (
        <div className="calm-feedback-banner" role="status">
          <CheckCircle2 size={18} />
          <span>{feedbackBanner}</span>
        </div>
      )}

      {/* STATO 1: HERO CENTRALE (Regola dei 3 secondi) */}
      {stage === 'idle' && (
        <div className="hero-panel">
          <div className="hero-halo-wrap">
            <button
              type="button"
              className="hero-wave-btn"
              onClick={() => handleDrawRandom()}
            >
              <Waves size={38} strokeWidth={1.9} />
              <span className="hero-btn-title">Fermati un istante</span>
              <span className="hero-btn-sub">Tocca per ricevere 1 azione immediata</span>
            </button>
          </div>

          <p className="hero-reassurance">
            Non ti stai vietando di mangiare: ti regali solo una pausa attiva per far scendere il
            picco dell&apos;impulso.
          </p>

          <button
            type="button"
            className="anchor-quick-btn"
            onClick={handleLaunchAnchor}
          >
            <Anchor size={16} />
            <span>
              {anchorPreview.isPersonalBest
                ? `La mia Ancora: ${anchorPreview.action.title}`
                : `Ancora rapida: ${anchorPreview.action.title}`}
            </span>
          </button>
        </div>
      )}

      {/* STATO 2: SCHEDA AZIONE CON TIMER SVG E MICRO-GUIDA */}
      {stage === 'active' && currentAction && (
        <div className="action-card" aria-live="polite">
          <div className="action-card-top">
            <span
              className={`category-badge cat-${currentAction.category}`}
            >
              {CATEGORY_META[currentAction.category].label}
            </span>

            <div className="action-meta-pills">
              <span className="duration-pill">
                <Clock size={13} /> {currentAction.durationMinutes} min
              </span>
              {currentWeight >= 1.3 && (
                <span className="affinity-pill" title="Alta efficacia storica per te">
                  <Sparkles size={13} /> Top per te
                </span>
              )}
            </div>
          </div>

          <h2 className="action-title">{currentAction.title}</h2>
          <p className="action-instruction">{currentAction.instruction}</p>

          {/* Micro-Guida Interattiva quando prevista dall'azione */}
          {currentAction.guideType && (
            <InteractiveGuide
              type={currentAction.guideType}
              isTimerRunning={isRunning}
              elapsedSeconds={elapsedSeconds}
              hapticsEnabled={preferences.hapticsEnabled}
            />
          )}

          {/* Timer Circolare SVG */}
          <div className="timer-block">
            <div className="svg-timer-container">
              <svg className="timer-svg" width="204" height="204" viewBox="0 0 204 204">
                <circle
                  className="timer-track"
                  cx="102"
                  cy="102"
                  r={radius}
                  strokeWidth="9"
                  fill="none"
                />
                <circle
                  className="timer-progress"
                  cx="102"
                  cy="102"
                  r={radius}
                  strokeWidth="9"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  transform="rotate(-90 102 102)"
                />
              </svg>
              <div className="timer-center-readout">
                <span className="timer-digits">{formatTimeMMSS(remainingSeconds)}</span>
                <span className="timer-status-text">
                  {isRunning
                    ? wakeLockActive
                      ? 'In corso · Schermo attivo'
                      : 'Onda in corso...'
                    : elapsedSeconds === 0
                    ? 'Pronto a partire'
                    : 'In pausa'}
                </span>
              </div>
            </div>

            {/* Controlli Primari Timer */}
            <div className="timer-controls-row">
              <button
                type="button"
                className="primary-btn timer-main-btn"
                onClick={togglePlayPause}
              >
                {isRunning ? (
                  <>
                    <Pause size={18} /> Pausa
                  </>
                ) : (
                  <>
                    <Play size={18} /> {elapsedSeconds === 0 ? 'Inizia ora' : 'Riprendi'}
                  </>
                )}
              </button>

              <button
                type="button"
                className="secondary-btn"
                onClick={handleFinishEarly}
              >
                Termina ora
              </button>
            </div>

            {/* Barra secondaria: Sottofondo audio & Reroll istantaneo */}
            <div className="card-footer-actions">
              <button
                type="button"
                className={`ghost-btn ${preferences.ambientSound !== 'none' ? 'is-active-audio' : ''}`}
                onClick={handleAmbientCycle}
                title="Cambia sottofondo sonoro rilassante (generato offline)"
              >
                {preferences.ambientSound === 'none' ? <VolumeX size={16} /> : <Volume2 size={16} />}
                <span>{ambientLabel}</span>
              </button>

              <button
                type="button"
                className="ghost-btn reroll-btn"
                onClick={() => handleDrawRandom(currentAction.id)}
              >
                <RefreshCw size={16} />
                <span>Cambia idea</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STATO 3: CHECK-IN POST-AZIONE + PROTOCOLLO HALT OPZIONALE */}
      {stage === 'checkin' && currentAction && (
        <div className="checkin-card" aria-live="polite">
          <span className="checkin-eyebrow">Pausa completata · {currentAction.title}</span>
          <h2 className="checkin-title">Come va l&apos;impulso adesso?</h2>
          <p className="checkin-sub">
            La tua risposta allena il motore di Onda Zero sulle azioni più efficaci per te.
          </p>

          {/* Triage emotivo HALT facoltativo a 1 tap */}
          <div className="halt-box">
            <span className="halt-label">Cosa l&apos;aveva acceso? (facoltativo, 1 tap)</span>
            <div className="halt-chips">
              {(Object.keys(HALT_META) as HaltTrigger[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`halt-chip ${selectedHalt === key ? 'is-selected' : ''}`}
                  onClick={() => setSelectedHalt(selectedHalt === key ? undefined : key)}
                >
                  <span>{HALT_META[key].emoji}</span>
                  <span>{HALT_META[key].label}</span>
                </button>
              ))}
            </div>
          </div>

          <input
            type="text"
            className="checkin-note-input"
            placeholder="Nota rapida facoltativa (es. dopo call pesante)..."
            value={note}
            maxLength={140}
            onChange={(e) => setNote(e.target.value)}
          />

          <div className="outcome-buttons">
            <button
              type="button"
              className="outcome-btn is-success"
              onClick={() => handleSaveOutcome('superata')}
            >
              <strong>Sì, onda superata</strong>
              <span>L&apos;urgenza è scesa, non sento più bisogno dello snack</span>
            </button>

            <button
              type="button"
              className="outcome-btn is-partial"
              onClick={() => handleSaveOutcome('meglio')}
            >
              <strong>Un po&apos; meglio</strong>
              <span>Tensione ridotta, ho ripreso più controllo</span>
            </button>

            <button
              type="button"
              className="outcome-btn is-hunger"
              onClick={() => handleSaveOutcome('fame_vera')}
            >
              <strong>No, era fame vera</strong>
              <span>Fame fisica reale: farò uno spuntino o pasto consapevole</span>
            </button>
          </div>
        </div>
      )}

      <AppleTestModal
        isOpen={appleModalOpen}
        onClose={() => setAppleModalOpen(false)}
        onStartWaveAction={() => handleDrawRandom()}
      />
    </section>
  );
};
