import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Brain,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Compass,
  HeartPulse,
  ShieldCheck,
  Sparkles,
  Waves,
} from 'lucide-react';
import { CreditsFooter } from './CreditsFooter';

interface Pillar {
  id: string;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  plainExplanation: string;
  howAppUsesIt: string;
  reference: string;
}

const SCIENTIFIC_PILLARS: Pillar[] = [
  {
    id: 'ei-theory',
    icon: <Brain size={20} />,
    title: 'Interferenza nella Memoria di Lavoro',
    subtitle: 'Elaborated Intrusion Theory of Desire',
    plainExplanation:
      'Una voglia improvvisa di dolce o salato non è quasi mai un bisogno calorico: nasce da una micro-scintilla (noia, vista di uno snack, stanchezza) che la mente amplifica creando immagini visive, olfattive e gustative vivide. Mantenere queste "immagini del desiderio" consuma memoria di lavoro (working memory).',
    howAppUsesIt:
      'Le azioni visuo-spaziali, motorie, tattili o olfattive (es. acqua fredda, profumo intenso, conto all’indietro, riordinare con le mani) occupano gli stessi canali cognitivi, togliendo "banda" all’immagine mentale del cibo finché si sgonfia in 2–5 minuti.',
    reference:
      'Kavanagh, Andrade & May (2005), Psychological Review; Kemps & Tiggemann (2007, 2015), studi sperimentali su craving alimentare e interferenza visuo-spaziale.',
  },
  {
    id: 'urge-surfing',
    icon: <Waves size={20} />,
    title: 'Urge Surfing e Decentramento',
    subtitle: 'Accettazione vs soppressione forzata',
    plainExplanation:
      'Imporre a se stessi "non devo assolutamente pensarci" attiva un effetto rimbalzo (ironic process): più combatti il pensiero di un cibo, più diventa magnetico. Osservarlo invece come un fenomeno fisico passeggero riduce la reattività automatica.',
    howAppUsesIt:
      'Onda Zero non proibisce di mangiare. Ti propone una breve finestra di osservazione ("surfare l’onda"): nel lungo periodo questo allena il decentramento metacognitivo e indebolisce il legame automatico stimolo → dispensa (estinzione comportamentale).',
    reference:
      'Marlatt & Gordon (1985), Relapse Prevention; Alberts et al. (2010), Appetite; Tapper (2018), Clinical Psychology Review ("Mindfulness and craving: effects and mechanisms").',
  },
  {
    id: 'if-then',
    icon: <Compass size={20} />,
    title: 'Azzeramento della Fatica Decisionale',
    subtitle: 'Implementation Intentions ("Se… Allora…")',
    plainExplanation:
      'Gli attacchi edonici colpiscono soprattutto la sera o dopo ore di lavoro, quando la corteccia prefrontale è affaticata. In quel momento dover "inventare qualcosa di sano da fare" richiede troppa energia esecutiva e vince l’abitudine più rapida: lo snack.',
    howAppUsesIt:
      'La Regola dei 3 secondi trasforma un’intenzione vaga in un piano automatico pre-confezionato ("Se sento la spinta → apro Onda Zero e faccio l’azione estratta"), regalando anche una piccola micro-dose di novità al circuito dopaminergico.',
    reference:
      'Gollwitzer (1999), American Psychologist ("Implementation Intentions"); Berridge (2009), distinzione neurobiologica tra "wanting" (spinta dopaminergica) e "liking" (piacere reale).',
  },
  {
    id: 'vagal-tone',
    icon: <HeartPulse size={20} />,
    title: 'Freno Vagale e Regolazione dello Stress',
    subtitle: 'Fisiologia autonomica e corteccia prefrontale',
    plainExplanation:
      'Tensione, ansia e fretta attivano il sistema simpatico (cortisolo e adrenalina), riducendo temporaneamente la capacità di autocontrollo della corteccia prefrontale e spingendo il cervello a cercare cibi iper-palatabili come calmante rapido.',
    howAppUsesIt:
      'Azioni come l’espirazione lenta prolungata (4-7-8), l’acqua fresca su viso e polsi o il rilascio muscolare stimolano meccanicamente il nervo vago, abbassano l’attivazione fisiologica e riaccendono la lucidità di scelta.',
    reference:
      'Zaccaro et al. (2018), Frontiers in Human Neuroscience; Laborde et al. (2022), revisioni su respirazione lenta, tono vagale (HRV) e autoregolazione.',
  },
  {
    id: 'ave-effect',
    icon: <ShieldCheck size={20} />,
    title: 'Protezione dal Senso di Colpa',
    subtitle: 'Neutralizzare l’Abstinence Violation Effect',
    plainExplanation:
      'Nelle diete rigide il vero danno non lo fa il singolo biscotto, ma la vergogna successiva ("Ormai ho rovinato tutto, tanto vale svuotare la confezione"), nota in psicologia clinica come Abstinence Violation Effect.',
    howAppUsesIt:
      'Il Test della Mela e l’opzione "No, era fame vera" legittimano la fame biologica senza giudizi. Anche quando cedi a uno snack emotivo, l’episodio resta solo un dato utile per conoscere i tuoi inneschi (HALT), mai una colpa.',
    reference:
      'Marlatt (1985), Abstinence Violation Effect; letteratura CBT sul pensiero dicotomico "tutto-o-nulla" nel comportamento alimentare.',
  },
];

export const ScienceView: React.FC = () => {
  const [openPillarId, setOpenPillarId] = useState<string | null>('ei-theory');
  const [showRefs, setShowRefs] = useState<boolean>(false);

  const togglePillar = (id: string) => {
    setOpenPillarId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="view-section science-section">
      {/* Intro onesta e trasparente */}
      <div className="panel-card science-hero-card">
        <div className="science-eyebrow">
          <BookOpen size={15} />
          <span>Guida trasparente · Solo per chi vuole approfondire</span>
        </div>
        <h2 className="science-main-title">
          Perché funziona, su quale scienza si basa e cosa aspettarsi davvero
        </h2>
        <p className="science-lead">
          <strong>Onda Zero non fa miracoli</strong> e non possiede alcun potere magico per
          cancellare le emozioni o la golosità umana. È uno strumento pratico costruito su meccanismi
          studiati dalla psicologia cognitiva e dalle neuroscienze delle abitudini per aiutarti nei{' '}
          <strong>3–10 minuti più vulnerabili</strong>: quelli in cui si accende il pilota
          automatico.
        </p>
      </div>

      {/* Cosa aspettarsi senza aspettarsi miracoli */}
      <div className="panel-card">
        <div className="card-title-with-icon">
          <CalendarClock size={19} />
          <h3 className="card-heading">Cosa aspettarsi (senza illusioni)</h3>
        </div>

        <p className="science-body-text">
          Un mito molto diffuso sostiene che bastino 21 giorni per cambiare un&apos;abitudine. Uno
          studio storico dell&apos;University College London (<strong>Lally et al., 2009</strong>) ha
          dimostrato che nella vita reale servono in media <strong>66 giorni</strong> (con una
          forchetta individuale tra 18 e 254 giorni) perché una nuova risposta diventi naturale.
        </p>

        <div className="expectations-timeline">
          <div className="timeline-step">
            <span className="timeline-badge">Giorni 1–14</span>
            <div>
              <strong>Fase dell&apos;interruttore di consapevolezza</strong>
              <p>
                Le voglie continueranno ad arrivare identiche a prima. Il vero risultato iniziale è
                accorgerti dell&apos;automatismo <em>prima</em> di aver già finito lo snack. Anche
                surfare 2 o 3 onde su 10 è un ottimo inizio.
              </p>
            </div>
          </div>

          <div className="timeline-step">
            <span className="timeline-badge">Settimane 3–6</span>
            <div>
              <strong>Riduzione dell&apos;urgenza percepita</strong>
              <p>
                Il cervello inizia a imparare che un picco di voglia non è un&apos;emergenza vitale.
                Noterai quali categorie (Sensoriale, Motoria, Manuale o Cognitiva) spengono meglio i
                tuoi specifici trigger di stress o noia.
              </p>
            </div>
          </div>

          <div className="timeline-step">
            <span className="timeline-badge">Oltre 2 mesi</span>
            <div>
              <strong>Nuovo riflesso più leggero (e zero perfezionismo)</strong>
              <p>
                Lo studio di Lally dimostra un dato rassicurante:{' '}
                <strong>cedere una sera o saltare una pausa NON azzera i progressi neurali</strong>{' '}
                accumulati. Conta la direzione nel tempo, mai la perfezione.
              </p>
            </div>
          </div>
        </div>

        <div className="miracle-reality-grid">
          <div className="reality-box is-not">
            <strong>Cosa NON farà questa app</strong>
            <ul>
              <li>Non eliminerà per sempre il desiderio di cibi buoni (ed è giusto così).</li>
              <li>Non compenserà pasti saltati o diete troppo restrittive.</li>
              <li>Non funzionerà il 100% delle volte, specie nelle giornate di forte esaurimento.</li>
            </ul>
          </div>

          <div className="reality-box is-can">
            <strong>Cosa PUÒ fare concretamente</strong>
            <ul>
              <li>Inserire un cuscinetto di 3–5 minuti tra emozione e dispensa.</li>
              <li>Aiutarti a distinguere fame di stomaco da fame di sollievo/dopamina.</li>
              <li>Rivelare i tuoi orari e inneschi ricorrenti senza giudicarti.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* I 5 Pilastri Scientifici (Accordion) */}
      <div className="panel-card">
        <div className="card-title-with-icon">
          <Sparkles size={19} />
          <h3 className="card-heading">I 5 meccanismi scientifici alla base</h3>
        </div>
        <p className="pref-hint" style={{ marginBottom: '12px' }}>
          Tocca ciascun principio per leggere come funziona nel cervello e nell&apos;app:
        </p>

        <div className="pillars-accordion">
          {SCIENTIFIC_PILLARS.map((pillar) => {
            const isOpen = openPillarId === pillar.id;
            return (
              <div key={pillar.id} className={`pillar-item ${isOpen ? 'is-open' : ''}`}>
                <button
                  type="button"
                  className="pillar-trigger"
                  onClick={() => togglePillar(pillar.id)}
                  aria-expanded={isOpen}
                >
                  <span className="pillar-icon">{pillar.icon}</span>
                  <div className="pillar-headings">
                    <strong>{pillar.title}</strong>
                    <span>{pillar.subtitle}</span>
                  </div>
                  <span className="pillar-chevron">
                    {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </span>
                </button>

                {isOpen && (
                  <div className="pillar-content">
                    <p>
                      <strong>Nel cervello:</strong> {pillar.plainExplanation}
                    </p>
                    <p>
                      <strong>In Onda Zero:</strong> {pillar.howAppUsesIt}
                    </p>
                    <p className="pillar-ref">📚 {pillar.reference}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Confini clinici e quando rivolgersi a un professionista */}
      <div className="panel-card clinical-boundary-card">
        <div className="card-title-with-icon">
          <AlertCircle size={19} />
          <h3 className="card-heading">Quando un&apos;app non basta (Confini importanti)</h3>
        </div>

        <p className="science-body-text">
          Onda Zero è pensata per il comune <em>snacking</em> emotivo o abitudinario quotidiano. Ci
          sono però due situazioni in cui ostinarsi a &ldquo;surfare l&apos;onda&rdquo; da soli è
          controproducente:
        </p>

        <ul className="clinical-list">
          <li>
            <strong>Restrizione alimentare diurna:</strong> se mangi troppo poco a colazione o a
            pranzo, gli attacchi serali non sono mancanza di forza di volontà, ma una risposta
            neurobiologica di sopravvivenza (impennata di grelina e neuropeptide Y). La soluzione lì
            è nutrire meglio il corpo durante la giornata.
          </li>
          <li>
            <strong>Abbuffate con perdita di controllo o forte sofferenza:</strong> se vivi episodi
            ricorrenti in cui mangi grandi quantità di cibo sentendo di non poterti fermare, seguiti
            da angoscia o condotte compensatorie, rivolgiti con fiducia a un{' '}
            <strong>psicoterapeuta, medico o nutrizionista esperto in comportamento alimentare</strong>.
            In quel percorso Onda Zero può restare, se il terapeuta lo ritiene utile, un semplice
            diario privato senza voti né calorie.
          </li>
        </ul>

        <button
          type="button"
          className="text-link-btn"
          onClick={() => setShowRefs((prev) => !prev)}
        >
          {showRefs
            ? 'Nascondi bibliografia scientifica completa'
            : 'Mostra bibliografia scientifica essenziale'}
        </button>

        {showRefs && (
          <ul className="biblio-list">
            <li>
              Kavanagh, D. J., Andrade, J., & May, J. (2005). <em>Imaginary relish and exquisite torture: The elaborated intrusion theory of desire.</em> Psychological Review, 112(2), 446–467.
            </li>
            <li>
              Kemps, E., & Tiggemann, M. (2010). <em>A cognitive experimental approach to understanding and reducing food cravings.</em> Current Directions in Psychological Science, 19(2), 86–90.
            </li>
            <li>
              Tapper, K. (2018). <em>Mindfulness and craving: effects and mechanisms.</em> Clinical Psychology Review, 59, 101–117.
            </li>
            <li>
              Alberts, H. J., Mulkens, S., Smeets, M., & Thewissen, R. (2010). <em>Coping with food cravings: Investigating the potential of a mindfulness-based intervention.</em> Appetite, 55(1), 160–163.
            </li>
            <li>
              Gollwitzer, P. M. (1999). <em>Implementation intentions: Strong effects of simple plans.</em> American Psychologist, 54(7), 493–503.
            </li>
            <li>
              Lally, P., van Jaarsveld, C. H., Potts, H. W., & Wardle, J. (2010). <em>How are habits formed: Modelling habit formation in the real world.</em> European Journal of Social Psychology, 40(6), 998–1009.
            </li>
            <li>
              Zaccaro, A., et al. (2018). <em>How breath-control can change your life: A systematic review on psycho-physiological correlates of slow breathing.</em> Frontiers in Human Neuroscience, 12, 353.
            </li>
          </ul>
        )}
      </div>

      <CreditsFooter />
    </section>
  );
};
