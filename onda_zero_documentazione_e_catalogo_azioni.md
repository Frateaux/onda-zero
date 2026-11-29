# Onda Zero — Documentazione Completa del Progetto

**Onda Zero** è una web app offline-first progettata per interrompere gli attacchi di fame nervosa (edonica) nel momento esatto in cui compaiono, sfruttando la **casualità controllata** per eliminare la fatica decisionale e offrire al cervello una micro-dose di novità sostitutiva.

---

## 1. Principi Fondamentali

* **Zero Attrito (Regola dei 3 secondi):** Nessuna registrazione, nessun login e nessun caricamento da rete. Dall'apertura dell'app all'ottenimento di un'azione concreta bastano 1 o 2 tap.
* **Offline-First & Privacy-First:** L'applicazione gira interamente in locale nel browser. Tutti i dati (storico, statistiche, azioni personalizzate) restano sul dispositivo tramite `localStorage`, con esportazione e ripristino in formato JSON.
* **Approccio non punitivo:** L'app non vieta di mangiare, ma propone una pausa attiva di pochi minuti per far scendere il picco dell'impulso. Include il *Test rapido della mela* per distinguere la fame fisica reale da quella emotiva.

---

## 2. Caratteristiche Tecniche e Funzionali

### 2.1 Interfaccia Utente (UI/UX)
* **Design calmo e mobile-first:** Palette naturale (verde salvia, terracotta delicato, sfondi caldi neutri) studiata per ridurre l'attivazione visiva ed evitare colori che stimolano l'appetito.
* **Navigazione a 3 sezioni:**
  1. **Azione:** Selettore rapido del contesto (*Tutti*, *A casa*, *Al lavoro / Fuori*, *Sera / Relax*), pulsante hero centrale, scheda azione con timer SVG circolare e check-in finale.
  2. **Statistiche:** KPI immediati (attacchi gestiti, % urgenze superate, minuti surfati), grafico delle fasce orarie critiche, classifica delle categorie e delle azioni più efficaci, diario cronologico con eliminazione selettiva.
  3. **Gestione:** Form per creare azioni personalizzate, elenco delle azioni custom e strumenti di backup/ripristino JSON e reset dati.

### 2.2 Motore Random Ponderato
L'estrazione non è puramente casuale, ma segue un algoritmo in 4 fasi:
1. **Filtro di contesto:** Seleziona solo le azioni compatibili con il luogo/momento scelto.
2. **Cooldown anti-ripetizione:** Esclude le ultime 3 azioni già proposte di recente.
3. **Ponderazione adattiva:** Calcola un peso $W$ basato sullo storico dell'utente:
   * Azioni con alto tasso di successo (*Superata* o *Un po' meglio*) ricevono un peso maggiore (fino a $1.8\times$).
   * Azioni mai provate ricevono un leggero bonus di esplorazione ($1.15\times$) per mantenere varietà.
4. **Reroll istantaneo:** Se l'azione proposta non è fattibile, il tasto *Cambia idea* ne estrae subito un'altra escludendo quella corrente.

### 2.3 Timer e Feedback Sensoriale
* **Timer SVG Circolare:** Conto alla rovescia visivo calibrato sulla durata dell'azione (da 2 a 15 minuti), con controlli *Inizia / Pausa / Riprendi* e *Termina ora*.
* **Segnale di fine sessione:** Accordo dolce generato via `Web Audio API` (senza file audio esterni) e feedback aptico opzionale tramite `Vibration API`.
* **Check-in post-azione:** Registra l'esito (*Sì, superata* / *Un po' meglio* / *No, era fame vera*) per alimentare le statistiche e l'algoritmo ponderato.

---

## 3. Catalogo Ampliato delle Azioni (64 Risposte)

Il database è suddiviso in **4 categorie bilanciate** (16 azioni per categoria), ciascuna etichettata con i contesti compatibili (`casa`, `lavoro`, `sera`) e la durata consigliata.

### 3.1 Reset Sensoriale (16 azioni)
*Interrompono lo stimolo orale o cambiano lo stato fisiologico attraverso sensi forti ma privi di calorie.*

| # | Titolo | Istruzione pratica | Contesti | Durata |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Spazzolino alla menta forte** | Lavati i denti con cura usando un dentifricio balsamico: il sapore intenso invia al cervello il segnale di fine pasto. | casa, sera | 3 min |
| 2 | **Acqua frizzante molto fredda** | Bevi lentamente un bicchiere grande di acqua frizzante fredda, concentrandoti sulle bollicine e sul senso di pienezza. | casa, lavoro, sera | 3 min |
| 3 | **Acqua fredda su viso e polsi** | Bagna i polsi e il viso con acqua fresca per 30 secondi. Attiva il nervo vago e riduce istantaneamente la tensione. | casa, lavoro | 2 min |
| 4 | **Infuso o tisana calda** | Prepara una tisana non zuccherata (finocchio, menta o camomilla) e sorseggiala lentamente lontano dalla dispensa. | casa, sera | 10 min |
| 5 | **Gomma o mentina senza zucchero** | Mastica una gomma alla menta o lascia sciogliere una mentina forte per occupare i recettori orali senza calorie. | casa, lavoro, sera | 5 min |
| 6 | **Boccata d'aria fresca** | Affacciati alla finestra o esci sul balcone. Fai 10 respiri profondi concentrandoti sulla temperatura dell'aria. | casa, lavoro, sera | 3 min |
| 7 | **Profumo o olio essenziale** | Annusa un profumo fresco, una crema profumata o un olio essenziale (agrumi, lavanda o eucalipto) per resettare l'olfatto. | casa, lavoro, sera | 2 min |
| 8 | **Doccia veloce o pediluvio** | Fai una breve doccia rilassante o immergi i piedi in acqua tiepida per cambiare completamente stato fisiologico. | casa, sera | 10 min |
| 9 | **Acqua tiepida con limone** | Bevi una tazza di acqua tiepida con qualche goccia di limone fresco: il gusto aspro spegne il desiderio di dolce. | casa, sera | 5 min |
| 10 | **Crema mani e massaggio** | Applica una crema idratante sulle mani e massaggia lentamente palmi e dita. Mani occupate e profumate frenano gli snack. | casa, lavoro, sera | 3 min |
| 11 | **Cambia luce e temperatura** | Abbassa le luci intense o apri la finestra per cambiare aria nella stanza: un micro-cambio ambientale rompe l'automatismo. | casa, sera | 2 min |
| 12 | **Cubetto di ghiaccio in mano** | Tieni un cubetto di ghiaccio nel palmo o passalo brevemente sui polsi concentrandoti sulla sensazione termica netta. | casa, sera | 2 min |
| 13 | **Collutorio balsamico** | Fai uno sciacquo energico con un collutorio alla menta per 45 secondi per azzerare immediatamente la salivazione da snack. | casa, sera | 2 min |
| 14 | **Impacco caldo su collo o pancia** | Appoggia una borsa dell'acqua calda o un cuscino ai noccioli di ciliegia sul collo o sull'addome per sciogliere lo stress. | casa, sera | 8 min |
| 15 | **Acqua aromatizzata al volo** | Riempi un bicchiere d'acqua aggiungendo una foglia di menta, una fettina di cetriolo o zenzero per stimolare il palato. | casa, lavoro | 3 min |
| 16 | **Pausa al buio o occhi chiusi** | Copri gli occhi con i palmi caldi delle mani (palming) per 2 minuti, eliminando ogni stimolo visivo e luminoso. | casa, lavoro, sera | 2 min |

---

### 3.2 Scarico Motorio (16 azioni)
*Mobilitano energia fisica, abbassano il cortisolo e offrono una compensazione chimica naturale tramite endorfine.*

| # | Titolo | Istruzione pratica | Contesti | Durata |
| :--- | :--- | :--- | :--- | :--- |
| 17 | **Due rampe di scale veloci** | Sali e scendi due rampe di scale a passo sostenuto per scaricare il cortisolo e attivare le endorfine. | casa, lavoro | 3 min |
| 18 | **Camminata di 10 minuti** | Esci subito a fare un breve giro dell'isolato a passo svelto, senza portare soldi o passare davanti a bar. | casa, lavoro | 10 min |
| 19 | **20 Squat a corpo libero** | Esegui 20 squat lenti e controllati. L'impegno dei grandi muscoli sposta l'attenzione cerebrale lontano dal cibo. | casa | 3 min |
| 20 | **Stretching collo e spalle** | Sciogli le tensioni con rotazioni lente delle spalle e allungamenti laterali del collo, respirando profondamente. | casa, lavoro, sera | 4 min |
| 21 | **Cambio stanza immediato** | Alzati subito dal punto in cui sei e spostati in un'altra stanza per almeno 5 minuti. Spezza il legame luogo-cibo. | casa, lavoro, sera | 5 min |
| 22 | **Posizione del bambino (Yoga)** | Siediti sui talloni e allunga le braccia in avanti sul pavimento o sul letto, rilassando schiena e addome. | casa, sera | 4 min |
| 23 | **Camminata in corridoio** | Alzati dalla scrivania e cammina per l'ufficio o il corridoio per qualche minuto, poi riempi la borraccia d'acqua. | lavoro | 4 min |
| 24 | **Scuoti braccia e gambe** | In piedi, scuoti vigorosamente mani, braccia e gambe per 60 secondi per rilasciare l'irrequietezza fisica accumulata. | casa | 2 min |
| 25 | **Allungamento schiena alla parete** | Appoggia le mani al muro e stendi la schiena a 90 gradi, lasciando cadere il petto verso il basso con respiri lenti. | casa, lavoro, sera | 3 min |
| 26 | **Balla una canzone intera** | Metti in cuffia un brano energico e muoviti liberamente per tutta la sua durata per ottenere una carica di dopamina sana. | casa | 4 min |
| 27 | **Mobilità caviglie e polsi** | Ruota lentamente polsi e caviglie da seduto, allungando le dita: perfetto per scaricare la tensione senza alzarti. | lavoro, sera | 3 min |
| 28 | **Plank da 60 secondi** | Mantieni la posizione di plank (sui gomiti o sulle mani) per 45-60 secondi concentrandoti solo sul respiro regolare. | casa | 2 min |
| 29 | **Torsione spinale da seduto** | Ruota dolcemente il busto a destra e poi a sinistra mantenendo la schiena dritta per 30 secondi per lato. | casa, lavoro, sera | 3 min |
| 30 | **Sollevamenti sui polpacci** | In piedi, sali e scendi lentamente sulle punte dei piedi per 25 ripetizioni, attivando la circolazione delle gambe. | casa, lavoro | 2 min |
| 31 | **Camminata a piedi nudi in casa** | Togli scarpe e ciabatte e cammina lentamente per 3 minuti sentendo il contatto della pianta del piede sul pavimento. | casa, sera | 3 min |
| 32 | **Apertura toracica alla porta** | Appoggia gli avambracci agli stipiti di una porta e sporgi leggermente il petto in avanti per aprire spalle e diaframma. | casa, lavoro | 2 min |

---

### 3.3 Impegno Manuale (16 azioni)
*Occupano entrambe le mani in micro-compiti concreti, rendendo fisicamente incompatibile il gesto di portare cibo alla bocca.*

| # | Titolo | Istruzione pratica | Contesti | Durata |
| :--- | :--- | :--- | :--- | :--- |
| 33 | **Riordina un singolo cassetto** | Scegli un solo cassetto disordinato, svuotalo e rimetti a posto solo ciò che serve. Le mani occupate bloccano l'impulso. | casa, sera | 8 min |
| 34 | **Pulisci lo schermo e la scrivania** | Sistema i fogli, allinea gli oggetti e pulisci lo schermo del telefono o del computer con un panno. | casa, lavoro | 5 min |
| 35 | **Scrivi 3 priorità su carta** | Prendi carta e penna e annota le 3 cose più importanti da fare oggi o domani, senza usare lo smartphone. | casa, lavoro, sera | 4 min |
| 36 | **Svuota 20 email o foto** | Apri la casella email o la galleria del telefono ed elimina 20 elementi inutili: micro-compito rapido e gratificante. | casa, lavoro, sera | 5 min |
| 37 | **Prepara i vestiti per domani** | Scegli e sistema gli abiti che indosserai domani, liberandoti da una decisione mattutina. | casa, sera | 5 min |
| 38 | **Cura le piante di casa** | Controlla il terriccio delle piante, rimuovi eventuali foglie secche e innaffia quelle che ne hanno bisogno. | casa | 6 min |
| 39 | **Piega una pila di panni** | Piega i vestiti puliti o sistema una mensola dell'armadio con calma e precisione. | casa, sera | 8 min |
| 40 | **Scarabocchia su un foglio** | Disegna motivi geometrici, linee o forme astratte su un foglio per qualche minuto: calma la mente e impegna le dita. | casa, lavoro, sera | 4 min |
| 41 | **Sistema portafoglio o borsa** | Togli vecchi scontrini, riordina tessere e chiavi. Un piccolo gesto concreto che dà subito senso di controllo. | casa, lavoro | 5 min |
| 42 | **Messaggio a una persona cara** | Scrivi un messaggio sincero o un breve vocale a un amico o familiare che non senti da qualche giorno. | casa, lavoro, sera | 4 min |
| 43 | **Prepara la borsa o lo zaino** | Controlla di avere caricabatterie, borraccia e tutto l'occorrente pronto per la prossima uscita. | casa, sera | 4 min |
| 44 | **Svuota la lavastoviglie o il lavello** | Riordina le stoviglie pulite o lava quelle nel lavello: ti tiene attivo e ti fa percepire la cucina come "chiusa". | casa, sera | 6 min |
| 45 | **Cura delle unghie o delle mani** | Lima le unghie o sistemati le mani con calma: un'attività di precisione che impedisce di toccare cibo. | casa, sera | 5 min |
| 46 | **Organizza i cavi e i caricatori** | Districa e arrotola ordinatamente i cavi sulla scrivania o sul comodino. | casa, lavoro, sera | 4 min |
| 47 | **Rifà il letto o sistema i cuscini** | Riordina il divano, piega le coperte e sprimaccia i cuscini per rinnovare visivamente la stanza. | casa, sera | 3 min |
| 48 | **Disiscriviti da 5 newsletter** | Apri la posta in arrivo e cancella l'iscrizione da 5 newsletter promozionali che non leggi mai. | casa, lavoro, sera | 4 min |

---

### 3.4 Deviazione Cognitiva (16 azioni)
*Spostano il focus della corteccia prefrontale, disinnescano il circuito della noia/stress e lasciano passare l'onda della grelina.*

| # | Titolo | Istruzione pratica | Contesti | Durata |
| :--- | :--- | :--- | :--- | :--- |
| 49 | **Respirazione 4-7-8** | Inspira dal naso per 4 secondi, trattieni per 7 ed espira lentamente dalla bocca per 8. Ripeti per almeno 5 cicli. | casa, lavoro, sera | 3 min |
| 50 | **Urge Surfing (Osserva l'onda)** | Chiudi gli occhi e osserva la fame come un'onda che sale e poi scende, senza giudicarla né reagire. Passerà da sola. | casa, lavoro, sera | 5 min |
| 51 | **Tecnica 5-4-3-2-1** | Individua attorno a te 5 cose che vedi, 4 che puoi toccare, 3 suoni che senti, 2 odori e 1 sensazione fisica. | casa, lavoro, sera | 4 min |
| 52 | **Ascolto attivo di un brano** | Metti le cuffie e ascolta una canzone intera concentrandoti solo su uno strumento (es. il basso o la batteria). | casa, lavoro, sera | 4 min |
| 53 | **Leggi 5 pagine di un libro** | Apri un libro o un articolo interessante che rimandi da tempo e leggi con calma per 10 minuti. | casa, sera | 10 min |
| 54 | **Nomina l'emozione reale** | Chiediti: sono davvero affamato o sono stanco, annoiato, stressato? Dai un nome preciso allo stato d'animo attuale. | casa, lavoro, sera | 3 min |
| 55 | **Conto alla rovescia da 100 per 7** | Conta mentalmente all'indietro partendo da 100 sottraendo 7 ogni volta (100, 93, 86...). Impegna subito la corteccia logica. | casa, lavoro, sera | 2 min |
| 56 | **Visualizza il dopo** | Immagina come ti sentirai tra 20 minuti: leggero e fiero se superi l'onda, oppure appesantito se cedi all'impulso. | casa, lavoro, sera | 2 min |
| 57 | **Podcast o audiolibro breve** | Ascolta 10 minuti di un podcast curioso o formativo mentre sei seduto comodo o fai un'attività leggera. | casa, sera | 10 min |
| 58 | **Pianifica una piccola gratificazione** | Pensa a qualcosa di piacevole non legato al cibo da fare nel weekend (una passeggiata, un film, un'uscita). | casa, lavoro, sera | 4 min |
| 59 | **Regola dei 15 minuti** | Dì a te stesso: "Non mi vieto di mangiare, aspetto solo 15 minuti". Fai partire il timer e torna a fare ciò che stavi facendo. | casa, lavoro, sera | 15 min |
| 60 | **Gioco mentale dell'alfabeto** | Scegli una categoria (es. città, film, animali) e trova mentalmente una parola per ogni lettera dalla A alla Z. | casa, lavoro, sera | 4 min |
| 61 | **Scrivi 3 cose di cui sei grato** | Annota rapidamente tre piccoli momenti positivi della giornata per spostare il cervello dalla mancanza alla soddisfazione. | casa, lavoro, sera | 3 min |
| 62 | **Impara 3 parole in un'altra lingua** | Apri un'app di lingue o cerca 3 nuovi vocaboli/espressioni in una lingua straniera e ripetili a voce alta. | casa, lavoro, sera | 4 min |
| 63 | **Body Scan rapido** | Passa in rassegna mentalmente il corpo dai piedi alla testa per 3 minuti, rilassando volontariamente mascella e spalle. | casa, lavoro, sera | 3 min |
| 64 | **Micro-puzzle o Sudoku** | Fai una partita veloce a un gioco di logica (Sudoku, parole crociate, scacchi lampo) per 5 minuti di focus totale. | casa, lavoro, sera | 5 min |

---

## 4. Roadmap Evolutiva Consigliata

1. **Installazione PWA nativa:** Aggiunta di `manifest.json`, icone adattive e `Service Worker` per installare *Onda Zero* sulla schermata Home di iOS e Android come app a schermo intero.
2. **Tema Scuro Automatico:** Modalità notturna a bassa luminosità per gli attacchi serali, così da non interferire con la melatonina.
3. **Gestione fine del catalogo:** Possibilità di disattivare singole azioni predefinite che non rispecchiano le proprie abitudini.
4. **Esportazione Report Mensile:** Riepilogo stampabile o condivisibile con un nutrizionista/psicologo per analizzare i pattern della fame emotiva.