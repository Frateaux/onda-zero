import React, { useEffect, useMemo, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { InteractiveGuideType } from '../types';
import { triggerHaptic } from '../utils/device';

interface Props {
  type: InteractiveGuideType;
  isTimerRunning: boolean;
  elapsedSeconds: number;
  hapticsEnabled: boolean;
}

export const InteractiveGuide: React.FC<Props> = ({
  type,
  isTimerRunning,
  elapsedSeconds,
  hapticsEnabled,
}) => {
  if (type === 'breath-478') {
    return (
      <Breath478Guide
        isTimerRunning={isTimerRunning}
        elapsedSeconds={elapsedSeconds}
        hapticsEnabled={hapticsEnabled}
      />
    );
  }
  if (type === 'urge-wave') {
    return <UrgeWaveGuide elapsedSeconds={elapsedSeconds} />;
  }
  if (type === 'grounding-54321') {
    return <Grounding54321Guide hapticsEnabled={hapticsEnabled} />;
  }
  if (type === 'countdown-100-7') {
    return <Countdown100By7Guide hapticsEnabled={hapticsEnabled} />;
  }
  return null;
};

const Breath478Guide: React.FC<{
  isTimerRunning: boolean;
  elapsedSeconds: number;
  hapticsEnabled: boolean;
}> = ({ isTimerRunning, elapsedSeconds, hapticsEnabled }) => {
  // Ciclo di 19 secondi: 4s inspira, 7s trattieni, 8s espira
  const cyclePos = elapsedSeconds % 19;
  const cycleNumber = Math.floor(elapsedSeconds / 19) + 1;

  let phaseLabel = 'Premi Inizia per guidare il respiro';
  let phaseSub = '4s inspira · 7s trattieni · 8s espira';
  let phaseKey = 'idle';
  let countdown = 4;

  if (isTimerRunning || elapsedSeconds > 0) {
    if (cyclePos < 4) {
      phaseKey = 'inhale';
      phaseLabel = 'Inspira dal naso';
      countdown = 4 - cyclePos;
      phaseSub = `Ciclo ${cycleNumber} · Espandi l'addome`;
    } else if (cyclePos < 11) {
      phaseKey = 'hold';
      phaseLabel = 'Trattieni il respiro';
      countdown = 11 - cyclePos;
      phaseSub = `Ciclo ${cycleNumber} · Rilassa spalle e mascella`;
    } else {
      phaseKey = 'exhale';
      phaseLabel = 'Espira lentamente dalla bocca';
      countdown = 19 - cyclePos;
      phaseSub = `Ciclo ${cycleNumber} · Lascia uscire la tensione`;
    }
  }

  useEffect(() => {
    if (!isTimerRunning) return;
    if (cyclePos === 0 || cyclePos === 4 || cyclePos === 11) {
      triggerHaptic(hapticsEnabled, 25);
    }
  }, [cyclePos, isTimerRunning, hapticsEnabled]);

  return (
    <div className="micro-guide breath-guide" aria-live="polite">
      <div className={`breath-orb-wrap phase-${phaseKey}`}>
        <div className="breath-orb">
          <span className="breath-sec">{isTimerRunning || elapsedSeconds > 0 ? `${countdown}s` : '4-7-8'}</span>
        </div>
      </div>
      <div className="breath-copy">
        <strong>{phaseLabel}</strong>
        <span>{phaseSub}</span>
      </div>
    </div>
  );
};

const URGE_PROMPTS = [
  "Nota dove si concentra l'impulso: bocca, gola o stomaco? Osservalo con curiosità.",
  "Immagina la voglia di mangiare come un'onda del mare: cresce, raggiunge la cresta e poi si scioglie a riva.",
  'Non devi combattere il pensiero del cibo né ubbidirgli. Lascialo scorrere sullo sfondo.',
  'Rilassa la lingua sul palato e lascia scendere le spalle di un centimetro.',
  'Stai già surfando il picco: ogni minuto che passa riduce la spinta chimica della grelina.',
];

const UrgeWaveGuide: React.FC<{ elapsedSeconds: number }> = ({ elapsedSeconds }) => {
  const promptIndex = Math.min(
    URGE_PROMPTS.length - 1,
    Math.floor(elapsedSeconds / 45)
  );

  return (
    <div className="micro-guide wave-guide">
      <svg className="wave-svg" viewBox="0 0 320 64" aria-hidden="true">
        <path
          className="wave-path-back"
          d="M0 36 Q 40 14, 80 36 T 160 36 T 240 36 T 320 36 L 320 64 L 0 64 Z"
        />
        <path
          className="wave-path-front"
          d="M0 40 Q 40 20, 80 40 T 160 40 T 240 40 T 320 40 L 320 64 L 0 64 Z"
        />
      </svg>
      <p className="wave-prompt">{URGE_PROMPTS[promptIndex]}</p>
    </div>
  );
};

const GROUNDING_STEPS = [
  { count: 5, label: 'cose che VEDI attorno a te (colori, ombre, dettagli)' },
  { count: 4, label: 'cose che puoi TOCCARE adesso (tessuto, tavolo, pelle)' },
  { count: 3, label: 'suoni che SENTI in sottofondo, vicini o lontani' },
  { count: 2, label: 'odori o profumi che percepisci nell’aria' },
  { count: 1, label: 'sensazione fisica calma (es. i piedi ben piantati a terra)' },
];

const Grounding54321Guide: React.FC<{ hapticsEnabled: boolean }> = ({ hapticsEnabled }) => {
  const [doneSteps, setDoneSteps] = useState<number[]>([]);

  const toggleStep = (count: number) => {
    triggerHaptic(hapticsEnabled, 20);
    setDoneSteps((prev) =>
      prev.includes(count) ? prev.filter((x) => x !== count) : [...prev, count]
    );
  };

  return (
    <div className="micro-guide grounding-guide">
      <div className="micro-guide-header">
        <span>Tocca ogni livello appena lo hai completato:</span>
        {doneSteps.length > 0 && (
          <button
            type="button"
            className="text-link-btn"
            onClick={() => setDoneSteps([])}
          >
            <RotateCcw size={13} /> Reset
          </button>
        )}
      </div>
      <div className="grounding-list">
        {GROUNDING_STEPS.map((step) => {
          const checked = doneSteps.includes(step.count);
          return (
            <button
              key={step.count}
              type="button"
              className={`grounding-item ${checked ? 'is-checked' : ''}`}
              onClick={() => toggleStep(step.count)}
            >
              <span className="grounding-badge">
                {checked ? <Check size={14} /> : step.count}
              </span>
              <span className="grounding-text">{step.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

const Countdown100By7Guide: React.FC<{ hapticsEnabled: boolean }> = ({ hapticsEnabled }) => {
  const [current, setCurrent] = useState(100);
  const [wrongAttempt, setWrongAttempt] = useState<number | null>(null);

  const expectedNext = current - 7;

  const choices = useMemo(() => {
    if (expectedNext < 0) return [];
    const distractors = [expectedNext + 1, expectedNext - 2, expectedNext + 3].filter(
      (n) => n >= 0 && n !== expectedNext
    );
    const all = [expectedNext, ...distractors.slice(0, 2)];
    // Ordine deterministico basato sul valore corrente
    return all.sort((a, b) => ((a * 17 + current) % 11) - ((b * 17 + current) % 11));
  }, [current, expectedNext]);

  const handlePick = (val: number) => {
    if (val === expectedNext) {
      triggerHaptic(hapticsEnabled, 20);
      setWrongAttempt(null);
      setCurrent(val);
    } else {
      triggerHaptic(hapticsEnabled, [30, 40, 30]);
      setWrongAttempt(val);
    }
  };

  return (
    <div className="micro-guide math-guide">
      {expectedNext >= 0 ? (
        <>
          <div className="math-status">
            <span>Valore attuale: <strong>{current}</strong></span>
            <span>Quanto fa {current} − 7?</span>
          </div>
          <div className="math-choices">
            {choices.map((val) => (
              <button
                key={val}
                type="button"
                className={`math-choice-btn ${wrongAttempt === val ? 'is-wrong' : ''}`}
                onClick={() => handlePick(val)}
              >
                {val}
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="math-complete">
          <strong>Sequenza completata fino a {current}! 🎉</strong>
          <button
            type="button"
            className="secondary-btn compact-btn"
            onClick={() => {
              setCurrent(100);
              setWrongAttempt(null);
            }}
          >
            Ricomincia da 100
          </button>
        </div>
      )}
    </div>
  );
};
