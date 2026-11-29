import { ActionItem } from '../types';

export const BUILTIN_ACTIONS: ActionItem[] = [
  // 3.1 Reset Sensoriale (1-16)
  {
    id: 'act-01',
    code: 1,
    title: 'Spazzolino alla menta forte',
    instruction:
      'Lavati i denti con cura usando un dentifricio balsamico: il sapore intenso invia al cervello il segnale di fine pasto.',
    category: 'sensoriale',
    contexts: ['casa', 'sera'],
    durationMinutes: 3,
  },
  {
    id: 'act-02',
    code: 2,
    title: 'Acqua frizzante molto fredda',
    instruction:
      'Bevi lentamente un bicchiere grande di acqua frizzante fredda, concentrandoti sulle bollicine e sul senso di pienezza.',
    category: 'sensoriale',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 3,
  },
  {
    id: 'act-03',
    code: 3,
    title: 'Acqua fredda su viso e polsi',
    instruction:
      'Bagna i polsi e il viso con acqua fresca per 30 secondi. Attiva il nervo vago e riduce istantaneamente la tensione.',
    category: 'sensoriale',
    contexts: ['casa', 'lavoro'],
    durationMinutes: 2,
  },
  {
    id: 'act-04',
    code: 4,
    title: 'Infuso o tisana calda',
    instruction:
      'Prepara una tisana non zuccherata (finocchio, menta o camomilla) e sorseggiala lentamente lontano dalla dispensa.',
    category: 'sensoriale',
    contexts: ['casa', 'sera'],
    durationMinutes: 10,
  },
  {
    id: 'act-05',
    code: 5,
    title: 'Gomma o mentina senza zucchero',
    instruction:
      'Mastica una gomma alla menta o lascia sciogliere una mentina forte per occupare i recettori orali senza calorie.',
    category: 'sensoriale',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 5,
  },
  {
    id: 'act-06',
    code: 6,
    title: "Boccata d'aria fresca",
    instruction:
      "Affacciati alla finestra o esci sul balcone. Fai 10 respiri profondi concentrandoti sulla temperatura dell'aria.",
    category: 'sensoriale',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 3,
  },
  {
    id: 'act-07',
    code: 7,
    title: 'Profumo o olio essenziale',
    instruction:
      "Annusa un profumo fresco, una crema profumata o un olio essenziale (agrumi, lavanda o eucalipto) per resettare l'olfatto.",
    category: 'sensoriale',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 2,
  },
  {
    id: 'act-08',
    code: 8,
    title: 'Doccia veloce o pediluvio',
    instruction:
      'Fai una breve doccia rilassante o immergi i piedi in acqua tiepida per cambiare completamente stato fisiologico.',
    category: 'sensoriale',
    contexts: ['casa', 'sera'],
    durationMinutes: 10,
  },
  {
    id: 'act-09',
    code: 9,
    title: 'Acqua tiepida con limone',
    instruction:
      'Bevi una tazza di acqua tiepida con qualche goccia di limone fresco: il gusto aspro spegne il desiderio di dolce.',
    category: 'sensoriale',
    contexts: ['casa', 'sera'],
    durationMinutes: 5,
  },
  {
    id: 'act-10',
    code: 10,
    title: 'Crema mani e massaggio',
    instruction:
      'Applica una crema idratante sulle mani e massaggia lentamente palmi e dita. Mani occupate e profumate frenano gli snack.',
    category: 'sensoriale',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 3,
  },
  {
    id: 'act-11',
    code: 11,
    title: 'Cambia luce e temperatura',
    instruction:
      "Abbassa le luci intense o apri la finestra per cambiare aria nella stanza: un micro-cambio ambientale rompe l'automatismo.",
    category: 'sensoriale',
    contexts: ['casa', 'sera'],
    durationMinutes: 2,
  },
  {
    id: 'act-12',
    code: 12,
    title: 'Cubetto di ghiaccio in mano',
    instruction:
      'Tieni un cubetto di ghiaccio nel palmo o passalo brevemente sui polsi concentrandoti sulla sensazione termica netta.',
    category: 'sensoriale',
    contexts: ['casa', 'sera'],
    durationMinutes: 2,
  },
  {
    id: 'act-13',
    code: 13,
    title: 'Collutorio balsamico',
    instruction:
      'Fai uno sciacquo energico con un collutorio alla menta per 45 secondi per azzerare immediatamente la salivazione da snack.',
    category: 'sensoriale',
    contexts: ['casa', 'sera'],
    durationMinutes: 2,
  },
  {
    id: 'act-14',
    code: 14,
    title: 'Impacco caldo su collo o pancia',
    instruction:
      "Appoggia una borsa dell'acqua calda o un cuscino ai noccioli di ciliegia sul collo o sull'addome per sciogliere lo stress.",
    category: 'sensoriale',
    contexts: ['casa', 'sera'],
    durationMinutes: 8,
  },
  {
    id: 'act-15',
    code: 15,
    title: 'Acqua aromatizzata al volo',
    instruction:
      "Riempi un bicchiere d'acqua aggiungendo una foglia di menta, una fettina di cetriolo o zenzero per stimolare il palato.",
    category: 'sensoriale',
    contexts: ['casa', 'lavoro'],
    durationMinutes: 3,
  },
  {
    id: 'act-16',
    code: 16,
    title: 'Pausa al buio o occhi chiusi',
    instruction:
      'Copri gli occhi con i palmi caldi delle mani (palming) per 2 minuti, eliminando ogni stimolo visivo e luminoso.',
    category: 'sensoriale',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 2,
  },

  // 3.2 Scarico Motorio (17-32)
  {
    id: 'act-17',
    code: 17,
    title: 'Due rampe di scale veloci',
    instruction:
      'Sali e scendi due rampe di scale a passo sostenuto per scaricare il cortisolo e attivare le endorfine.',
    category: 'motorio',
    contexts: ['casa', 'lavoro'],
    durationMinutes: 3,
  },
  {
    id: 'act-18',
    code: 18,
    title: 'Camminata di 10 minuti',
    instruction:
      "Esci subito a fare un breve giro dell'isolato a passo svelto, senza portare soldi o passare davanti a bar.",
    category: 'motorio',
    contexts: ['casa', 'lavoro'],
    durationMinutes: 10,
  },
  {
    id: 'act-19',
    code: 19,
    title: '20 Squat a corpo libero',
    instruction:
      "Esegui 20 squat lenti e controllati. L'impegno dei grandi muscoli sposta l'attenzione cerebrale lontano dal cibo.",
    category: 'motorio',
    contexts: ['casa'],
    durationMinutes: 3,
  },
  {
    id: 'act-20',
    code: 20,
    title: 'Stretching collo e spalle',
    instruction:
      'Sciogli le tensioni con rotazioni lente delle spalle e allungamenti laterali del collo, respirando profondamente.',
    category: 'motorio',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 4,
  },
  {
    id: 'act-21',
    code: 21,
    title: 'Cambio stanza immediato',
    instruction:
      "Alzati subito dal punto in cui sei e spostati in un'altra stanza per almeno 5 minuti. Spezza il legame luogo-cibo.",
    category: 'motorio',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 5,
  },
  {
    id: 'act-22',
    code: 22,
    title: 'Posizione del bambino (Yoga)',
    instruction:
      'Siediti sui talloni e allunga le braccia in avanti sul pavimento o sul letto, rilassando schiena e addome.',
    category: 'motorio',
    contexts: ['casa', 'sera'],
    durationMinutes: 4,
  },
  {
    id: 'act-23',
    code: 23,
    title: 'Camminata in corridoio',
    instruction:
      "Alzati dalla scrivania e cammina per l'ufficio o il corridoio per qualche minuto, poi riempi la borraccia d'acqua.",
    category: 'motorio',
    contexts: ['lavoro'],
    durationMinutes: 4,
  },
  {
    id: 'act-24',
    code: 24,
    title: 'Scuoti braccia e gambe',
    instruction:
      "In piedi, scuoti vigorosamente mani, braccia e gambe per 60 secondi per rilasciare l'irrequietezza fisica accumulata.",
    category: 'motorio',
    contexts: ['casa'],
    durationMinutes: 2,
  },
  {
    id: 'act-25',
    code: 25,
    title: 'Allungamento schiena alla parete',
    instruction:
      'Appoggia le mani al muro e stendi la schiena a 90 gradi, lasciando cadere il petto verso il basso con respiri lenti.',
    category: 'motorio',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 3,
  },
  {
    id: 'act-26',
    code: 26,
    title: 'Balla una canzone intera',
    instruction:
      'Metti in cuffia un brano energico e muoviti liberamente per tutta la sua durata per ottenere una carica di dopamina sana.',
    category: 'motorio',
    contexts: ['casa'],
    durationMinutes: 4,
  },
  {
    id: 'act-27',
    code: 27,
    title: 'Mobilità caviglie e polsi',
    instruction:
      'Ruota lentamente polsi e caviglie da seduto, allungando le dita: perfetto per scaricare la tensione senza alzarti.',
    category: 'motorio',
    contexts: ['lavoro', 'sera'],
    durationMinutes: 3,
  },
  {
    id: 'act-28',
    code: 28,
    title: 'Plank da 60 secondi',
    instruction:
      'Mantieni la posizione di plank (sui gomiti o sulle mani) per 45-60 secondi concentrandoti solo sul respiro regolare.',
    category: 'motorio',
    contexts: ['casa'],
    durationMinutes: 2,
  },
  {
    id: 'act-29',
    code: 29,
    title: 'Torsione spinale da seduto',
    instruction:
      'Ruota dolcemente il busto a destra e poi a sinistra mantenendo la schiena dritta per 30 secondi per lato.',
    category: 'motorio',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 3,
  },
  {
    id: 'act-30',
    code: 30,
    title: 'Sollevamenti sui polpacci',
    instruction:
      'In piedi, sali e scendi lentamente sulle punte dei piedi per 25 ripetizioni, attivando la circolazione delle gambe.',
    category: 'motorio',
    contexts: ['casa', 'lavoro'],
    durationMinutes: 2,
  },
  {
    id: 'act-31',
    code: 31,
    title: 'Camminata a piedi nudi in casa',
    instruction:
      'Togli scarpe e ciabatte e cammina lentamente per 3 minuti sentendo il contatto della pianta del piede sul pavimento.',
    category: 'motorio',
    contexts: ['casa', 'sera'],
    durationMinutes: 3,
  },
  {
    id: 'act-32',
    code: 32,
    title: 'Apertura toracica alla porta',
    instruction:
      'Appoggia gli avambracci agli stipiti di una porta e sporgi leggermente il petto in avanti per aprire spalle e diaframma.',
    category: 'motorio',
    contexts: ['casa', 'lavoro'],
    durationMinutes: 2,
  },

  // 3.3 Impegno Manuale (33-48)
  {
    id: 'act-33',
    code: 33,
    title: 'Riordina un singolo cassetto',
    instruction:
      "Scegli un solo cassetto disordinato, svuotalo e rimetti a posto solo ciò che serve. Le mani occupate bloccano l'impulso.",
    category: 'manuale',
    contexts: ['casa', 'sera'],
    durationMinutes: 8,
  },
  {
    id: 'act-34',
    code: 34,
    title: 'Pulisci lo schermo e la scrivania',
    instruction:
      'Sistema i fogli, allinea gli oggetti e pulisci lo schermo del telefono o del computer con un panno.',
    category: 'manuale',
    contexts: ['casa', 'lavoro'],
    durationMinutes: 5,
  },
  {
    id: 'act-35',
    code: 35,
    title: 'Scrivi 3 priorità su carta',
    instruction:
      'Prendi carta e penna e annota le 3 cose più importanti da fare oggi o domani, senza usare lo smartphone.',
    category: 'manuale',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 4,
  },
  {
    id: 'act-36',
    code: 36,
    title: 'Svuota 20 email o foto',
    instruction:
      'Apri la casella email o la galleria del telefono ed elimina 20 elementi inutili: micro-compito rapido e gratificante.',
    category: 'manuale',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 5,
  },
  {
    id: 'act-37',
    code: 37,
    title: 'Prepara i vestiti per domani',
    instruction:
      'Scegli e sistema gli abiti che indosserai domani, liberandoti da una decisione mattutina.',
    category: 'manuale',
    contexts: ['casa', 'sera'],
    durationMinutes: 5,
  },
  {
    id: 'act-38',
    code: 38,
    title: 'Cura le piante di casa',
    instruction:
      'Controlla il terriccio delle piante, rimuovi eventuali foglie secche e innaffia quelle che ne hanno bisogno.',
    category: 'manuale',
    contexts: ['casa'],
    durationMinutes: 6,
  },
  {
    id: 'act-39',
    code: 39,
    title: 'Piega una pila di panni',
    instruction:
      "Piega i vestiti puliti o sistema una mensola dell'armadio con calma e precisione.",
    category: 'manuale',
    contexts: ['casa', 'sera'],
    durationMinutes: 8,
  },
  {
    id: 'act-40',
    code: 40,
    title: 'Scarabocchia su un foglio',
    instruction:
      'Disegna motivi geometrici, linee o forme astratte su un foglio per qualche minuto: calma la mente e impegna le dita.',
    category: 'manuale',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 4,
  },
  {
    id: 'act-41',
    code: 41,
    title: 'Sistema portafoglio o borsa',
    instruction:
      'Togli vecchi scontrini, riordina tessere e chiavi. Un piccolo gesto concreto che dà subito senso di controllo.',
    category: 'manuale',
    contexts: ['casa', 'lavoro'],
    durationMinutes: 5,
  },
  {
    id: 'act-42',
    code: 42,
    title: 'Messaggio a una persona cara',
    instruction:
      'Scrivi un messaggio sincero o un breve vocale a un amico o familiare che non senti da qualche giorno.',
    category: 'manuale',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 4,
  },
  {
    id: 'act-43',
    code: 43,
    title: 'Prepara la borsa o lo zaino',
    instruction:
      "Controlla di avere caricabatterie, borraccia e tutto l'occorrente pronto per la prossima uscita.",
    category: 'manuale',
    contexts: ['casa', 'sera'],
    durationMinutes: 4,
  },
  {
    id: 'act-44',
    code: 44,
    title: 'Svuota la lavastoviglie o il lavello',
    instruction:
      'Riordina le stoviglie pulite o lava quelle nel lavello: ti tiene attivo e ti fa percepire la cucina come "chiusa".',
    category: 'manuale',
    contexts: ['casa', 'sera'],
    durationMinutes: 6,
  },
  {
    id: 'act-45',
    code: 45,
    title: 'Cura delle unghie o delle mani',
    instruction:
      "Lima le unghie o sistemati le mani con calma: un'attività di precisione che impedisce di toccare cibo.",
    category: 'manuale',
    contexts: ['casa', 'sera'],
    durationMinutes: 5,
  },
  {
    id: 'act-46',
    code: 46,
    title: 'Organizza i cavi e i caricatori',
    instruction: 'Districa e arrotola ordinatamente i cavi sulla scrivania o sul comodino.',
    category: 'manuale',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 4,
  },
  {
    id: 'act-47',
    code: 47,
    title: 'Rifà il letto o sistema i cuscini',
    instruction:
      'Riordina il divano, piega le coperte e sprimaccia i cuscini per rinnovare visivamente la stanza.',
    category: 'manuale',
    contexts: ['casa', 'sera'],
    durationMinutes: 3,
  },
  {
    id: 'act-48',
    code: 48,
    title: 'Disiscriviti da 5 newsletter',
    instruction:
      "Apri la posta in arrivo e cancella l'iscrizione da 5 newsletter promozionali che non leggi mai.",
    category: 'manuale',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 4,
  },

  // 3.4 Deviazione Cognitiva (49-64)
  {
    id: 'act-49',
    code: 49,
    title: 'Respirazione 4-7-8',
    instruction:
      'Inspira dal naso per 4 secondi, trattieni per 7 ed espira lentamente dalla bocca per 8. Ripeti per almeno 5 cicli.',
    category: 'cognitivo',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 3,
    guideType: 'breath-478',
  },
  {
    id: 'act-50',
    code: 50,
    title: "Urge Surfing (Osserva l'onda)",
    instruction:
      "Chiudi gli occhi e osserva la fame come un'onda che sale e poi scende, senza giudicarla né reagire. Passerà da sola.",
    category: 'cognitivo',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 5,
    guideType: 'urge-wave',
  },
  {
    id: 'act-51',
    code: 51,
    title: 'Tecnica 5-4-3-2-1',
    instruction:
      'Individua attorno a te 5 cose che vedi, 4 che puoi toccare, 3 suoni che senti, 2 odori e 1 sensazione fisica.',
    category: 'cognitivo',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 4,
    guideType: 'grounding-54321',
  },
  {
    id: 'act-52',
    code: 52,
    title: 'Ascolto attivo di un brano',
    instruction:
      'Metti le cuffie e ascolta una canzone intera concentrandoti solo su uno strumento (es. il basso o la batteria).',
    category: 'cognitivo',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 4,
  },
  {
    id: 'act-53',
    code: 53,
    title: 'Leggi 5 pagine di un libro',
    instruction:
      'Apri un libro o un articolo interessante che rimandi da tempo e leggi con calma per 10 minuti.',
    category: 'cognitivo',
    contexts: ['casa', 'sera'],
    durationMinutes: 10,
  },
  {
    id: 'act-54',
    code: 54,
    title: "Nomina l'emozione reale",
    instruction:
      "Chiediti: sono davvero affamato o sono stanco, annoiato, stressato? Dai un nome preciso allo stato d'animo attuale.",
    category: 'cognitivo',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 3,
  },
  {
    id: 'act-55',
    code: 55,
    title: 'Conto alla rovescia da 100 per 7',
    instruction:
      "Conta mentalmente all'indietro partendo da 100 sottraendo 7 ogni volta (100, 93, 86...). Impegna subito la corteccia logica.",
    category: 'cognitivo',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 2,
    guideType: 'countdown-100-7',
  },
  {
    id: 'act-56',
    code: 56,
    title: 'Visualizza il dopo',
    instruction:
      "Immagina come ti sentirai tra 20 minuti: leggero e fiero se superi l'onda, oppure appesantito se cedi all'impulso.",
    category: 'cognitivo',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 2,
  },
  {
    id: 'act-57',
    code: 57,
    title: 'Podcast o audiolibro breve',
    instruction:
      "Ascolta 10 minuti di un podcast curioso o formativo mentre sei seduto comodo o fai un'attività leggera.",
    category: 'cognitivo',
    contexts: ['casa', 'sera'],
    durationMinutes: 10,
  },
  {
    id: 'act-58',
    code: 58,
    title: 'Pianifica una piccola gratificazione',
    instruction:
      "Pensa a qualcosa di piacevole non legato al cibo da fare nel weekend (una passeggiata, un film, un'uscita).",
    category: 'cognitivo',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 4,
  },
  {
    id: 'act-59',
    code: 59,
    title: 'Regola dei 15 minuti',
    instruction:
      'Dì a te stesso: "Non mi vieto di mangiare, aspetto solo 15 minuti". Fai partire il timer e torna a fare ciò che stavi facendo.',
    category: 'cognitivo',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 15,
  },
  {
    id: 'act-60',
    code: 60,
    title: "Gioco mentale dell'alfabeto",
    instruction:
      'Scegli una categoria (es. città, film, animali) e trova mentalmente una parola per ogni lettera dalla A alla Z.',
    category: 'cognitivo',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 4,
  },
  {
    id: 'act-61',
    code: 61,
    title: 'Scrivi 3 cose di cui sei grato',
    instruction:
      'Annota rapidamente tre piccoli momenti positivi della giornata per spostare il cervello dalla mancanza alla soddisfazione.',
    category: 'cognitivo',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 3,
  },
  {
    id: 'act-62',
    code: 62,
    title: "Impara 3 parole in un'altra lingua",
    instruction:
      "Apri un'app di lingue o cerca 3 nuovi vocaboli/espressioni in una lingua straniera e ripetili a voce alta.",
    category: 'cognitivo',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 4,
  },
  {
    id: 'act-63',
    code: 63,
    title: 'Body Scan rapido',
    instruction:
      'Passa in rassegna mentalmente il corpo dai piedi alla testa per 3 minuti, rilassando volontariamente mascella e spalle.',
    category: 'cognitivo',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 3,
  },
  {
    id: 'act-64',
    code: 64,
    title: 'Micro-puzzle o Sudoku',
    instruction:
      'Fai una partita veloce a un gioco di logica (Sudoku, parole crociate, scacchi lampo) per 5 minuti di focus totale.',
    category: 'cognitivo',
    contexts: ['casa', 'lavoro', 'sera'],
    durationMinutes: 5,
  },
];
