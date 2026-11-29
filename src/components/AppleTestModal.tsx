import React, { useState } from 'react';
import { Apple, Sparkles, Utensils, X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onStartWaveAction: () => void;
}

export const AppleTestModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onStartWaveAction,
}) => {
  const [step, setStep] = useState<'question' | 'physical' | 'emotional'>('question');

  if (!isOpen) return null;

  const resetAndClose = () => {
    setStep('question');
    onClose();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="apple-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <div className="modal-title-row">
            <span className="apple-icon-wrap">
              <Apple size={20} />
            </span>
            <h3 id="apple-modal-title">Test rapido della mela</h3>
          </div>
          <button type="button" className="icon-close-btn" onClick={resetAndClose} aria-label="Chiudi">
            <X size={18} />
          </button>
        </div>

        {step === 'question' && (
          <div className="modal-body">
            <p className="modal-lead">
              Chiudi gli occhi per 3 secondi e immagina di avere davanti solo{' '}
              <strong>una mela semplice</strong> (o un piatto di verdure scondite).
            </p>
            <p className="modal-sub">
              La mangeresti volentieri adesso perché lo stomaco brontola o senti un calo di energie?
            </p>
            <div className="apple-choice-stack">
              <button
                type="button"
                className="apple-choice-btn"
                onClick={() => setStep('physical')}
              >
                <Utensils size={18} />
                <div>
                  <strong>Sì, mangerei anche una mela</strong>
                  <span>La fame è graduale, fisica, nello stomaco</span>
                </div>
              </button>
              <button
                type="button"
                className="apple-choice-btn is-hedonic"
                onClick={() => setStep('emotional')}
              >
                <Sparkles size={18} />
                <div>
                  <strong>No, cerco qualcosa di specifico/goloso</strong>
                  <span>Voglia improvvisa di dolce, croccante o salato</span>
                </div>
              </button>
            </div>
          </div>
        )}

        {step === 'physical' && (
          <div className="modal-body">
            <div className="result-callout is-nourish">
              <strong>Sembra fame fisica reale 🍏</strong>
              <p>
                Nessun senso di colpa: il tuo corpo chiede carburante. Prepara uno spuntino sano e
                bilanciato (frutta, yogurt, frutta secca o un pasto vero), siediti a tavola e
                mangialo lentamente senza schermi.
              </p>
            </div>
            <div className="modal-actions">
              <button type="button" className="primary-btn full-width" onClick={resetAndClose}>
                Perfetto, mangio con consapevolezza
              </button>
            </div>
          </div>
        )}

        {step === 'emotional' && (
          <div className="modal-body">
            <div className="result-callout is-wave">
              <strong>È fame nervosa (edonica) 🌊</strong>
              <p>
                Il cervello non cerca calorie, ma un cambio di stato (dopamina o sollievo da stress e
                noia). L&apos;onda dura in media 5–10 minuti: surfiamola adesso con una micro-azione!
              </p>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="primary-btn full-width"
                onClick={() => {
                  setStep('question');
                  onClose();
                  onStartWaveAction();
                }}
              >
                Dammi subito un&apos;azione anti-onda
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
