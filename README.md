# 🌊 Onda Zero — Surfa l'impulso

**Onda Zero** è una web app **offline-first e privacy-first** progettata per interrompere gli attacchi di fame nervosa (edonica) nel momento esatto in cui compaiono, sfruttando la **casualità controllata** per azzerare la fatica decisionale.

## Caratteristiche principali

- **Regola dei 3 secondi (Zero Attrito):** nessun login, nessun account e nessun tracciamento esterno. Dall'apertura dell'app all'azione concreta basta 1 tap.
- **Catalogo di 64 azioni bilanciate:** suddivise in *Reset Sensoriale*, *Scarico Motorio*, *Impegno Manuale* e *Deviazione Cognitiva*, con possibilità di creare azioni personalizzate o silenziare quelle non adatte.
- **Motore Adattivo (*Contextual Bandit*):** pondera l'estrazione in base a contesto (*Casa*, *Lavoro/Fuori*, *Sera/Relax*), fascia oraria, storico di efficacia con decadimento temporale e anti-ripetizione.
- **Micro-guide interattive integrate:** *Respirazione 4-7-8* con guida visiva e aptica, *Urge Surfing*, *Tecnica 5-4-3-2-1*, *Conto da 100 per 7* e *Test rapido della mela*.
- **Audio procedurale offline (`Web Audio API`) & `Screen Wake Lock`:** accordo armonico di fine pausa e paesaggi sonori sintetizzati in tempo reale (*Onda marina*, *Suono caldo*) a zero byte di rete.
- **Statistiche HALT & Report Clinico PDF:** mappatura delle fasce orarie critiche e degli inneschi emotivi, con vista di stampa A4 pensata per il confronto con nutrizionisti o psicoterapeuti.
- **Sezione "Scienza":** guida trasparente sui meccanismi neuro-psicologici alla base, aspettative realistiche (curva dei 66 giorni) e confini clinici.
- **100% Locale & Installabile (PWA):** dati salvati esclusivamente sul dispositivo (`IndexedDB` + backup JSON) e installabile sulla Home di Android e iOS.

---

## Sviluppo locale

```bash
npm install
npm run dev
```

Per eseguire i test automatici e la build di produzione:

```bash
npm test
npm run build
```

---

## Pubblicazione automatica su GitHub Pages

Il progetto include già `.github/workflows/deploy.yml`:

1. Pubblica questo repository su GitHub (visibilità **Public** per GitHub Pages gratuito).
2. Su GitHub apri **Settings → Pages**.
3. Sotto **Build and deployment → Source**, seleziona **GitHub Actions**.
4. A ogni modifica inviata sul branch `main`, GitHub eseguirà i test, compilerà `dist/` e aggiornerà automaticamente il sito.

Documentazione completa del progetto e catalogo azioni: [onda_zero_documentazione_e_catalogo_azioni.md](./onda_zero_documentazione_e_catalogo_azioni.md).

---

## Autore & Contatti

Ideato e sviluppato da **Frateaux**
- Email: [beniamino.boiano@gmail.com](mailto:beniamino.boiano@gmail.com)
- Telefono / WhatsApp: +39 329 315 4460

