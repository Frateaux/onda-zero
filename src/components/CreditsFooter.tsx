import React, { useRef, useState } from 'react';
import { Heart, Mail, MessageCircle, Phone } from 'lucide-react';
import { OwnerTelemetryModal } from './OwnerTelemetryModal';

export const CreditsFooter: React.FC = () => {
  const [ownerOpen, setOwnerOpen] = useState(false);
  const tapCountRef = useRef<number>(0);
  const resetTimerRef = useRef<number | null>(null);

  const handleSecretTap = () => {
    tapCountRef.current += 1;
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      setOwnerOpen(true);
      return;
    }
    resetTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 2500);
  };

  return (
    <>
      <footer className="credits-card no-print" aria-label="Crediti e contatti autore">
        <div className="credits-top">
          <span
            className="credits-badge secret-tap-target"
            onClick={handleSecretTap}
          >
            <Heart size={13} /> Progetto indipendente · v1.0
          </span>
          <p className="credits-author">
            Ideato e realizzato da <strong>Frateaux</strong>
          </p>
          <p className="credits-sub">
            Hai provato l&apos;app, trovato un bug o vuoi suggerire una nuova azione? Scrivimi
            liberamente:
          </p>
        </div>

        <div className="credits-links">
          <a
            className="credit-pill"
            href="mailto:beniamino.boiano@gmail.com?subject=Feedback%20Onda%20Zero"
          >
            <Mail size={14} />
            <span>beniamino.boiano@gmail.com</span>
          </a>

          <a className="credit-pill" href="tel:+393293154460">
            <Phone size={14} />
            <span>329 315 4460</span>
          </a>

          <a
            className="credit-pill is-wa"
            href="https://wa.me/393293154460?text=Ciao%20Frateaux!%20Sto%20provando%20Onda%20Zero%20e%20volevo%20dirti..."
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle size={14} />
            <span>WhatsApp diretto</span>
          </a>
        </div>
      </footer>

      <OwnerTelemetryModal isOpen={ownerOpen} onClose={() => setOwnerOpen(false)} />
    </>
  );
};
