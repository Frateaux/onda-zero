import React, { useMemo, useRef, useState } from 'react';
import {
  Download,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  Search,
  Sliders,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ActionCategory,
  ActionContext,
  ActionItem,
  AppStateData,
  CATEGORY_META,
  ThemePreference,
  UserPreferences,
} from '../types';
import { validateAndNormalizeState } from '../storage/db';
import { CreditsFooter } from './CreditsFooter';

interface Props {
  builtinActions: ActionItem[];
  customActions: ActionItem[];
  preferences: UserPreferences;
  fullState: AppStateData;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onAddCustomAction: (action: Omit<ActionItem, 'id' | 'isCustom'>) => void;
  onDeleteCustomAction: (id: string) => void;
  onToggleMuteAction: (id: string) => void;
  onImportState: (newState: AppStateData) => void;
  onResetAllData: () => void;
}

export const ManageView: React.FC<Props> = ({
  builtinActions,
  customActions,
  preferences,
  fullState,
  onUpdatePreferences,
  onAddCustomAction,
  onDeleteCustomAction,
  onToggleMuteAction,
  onImportState,
  onResetAllData,
}) => {
  // Form nuova azione custom
  const [title, setTitle] = useState('');
  const [instruction, setInstruction] = useState('');
  const [category, setCategory] = useState<ActionCategory>('sensoriale');
  const [contexts, setContexts] = useState<ActionContext[]>(['casa', 'sera']);
  const [durationMinutes, setDurationMinutes] = useState<number>(4);

  // Filtro catalogo
  const [searchQuery, setSearchQuery] = useState('');
  const [catFilter, setCatFilter] = useState<'tutte' | ActionCategory>('tutte');

  // Messaggi di stato backup/reset
  const [statusMessage, setStatusMessage] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const toggleContextSelection = (ctx: ActionContext) => {
    setContexts((prev) =>
      prev.includes(ctx)
        ? prev.length > 1
          ? prev.filter((c) => c !== ctx)
          : prev
        : [...prev, ctx]
    );
  };

  const handleCreateAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !instruction.trim()) return;

    onAddCustomAction({
      title: title.trim(),
      instruction: instruction.trim(),
      category,
      contexts,
      durationMinutes,
    });

    setTitle('');
    setInstruction('');
    setDurationMinutes(4);
    setStatusMessage({ type: 'ok', text: 'Azione personalizzata aggiunta al catalogo!' });
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(fullState, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateTag = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `onda-zero-backup-${dateTag}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage({ type: 'ok', text: 'Backup JSON esportato sul dispositivo.' });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const validated = validateAndNormalizeState(parsed);
      onImportState(validated);
      setStatusMessage({
        type: 'ok',
        text: `Ripristino completato: ${validated.sessions.length} sessioni e ${validated.customActions.length} azioni custom caricate.`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text:
          err instanceof Error
            ? `Errore importazione: ${err.message}`
            : 'Il file selezionato non è un backup JSON valido.',
      });
    } finally {
      e.target.value = '';
    }
  };

  const combinedCatalog = useMemo(() => {
    const all = [...customActions, ...builtinActions];
    return all.filter((item) => {
      if (catFilter !== 'tutte' && item.category !== catFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.instruction.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [builtinActions, customActions, catFilter, searchQuery]);

  const mutedSet = useMemo(
    () => new Set(preferences.mutedActionIds),
    [preferences.mutedActionIds]
  );

  return (
    <section className="view-section manage-section">
      {statusMessage && (
        <div
          className={`status-banner ${statusMessage.type === 'err' ? 'is-error' : 'is-ok'}`}
          role="status"
        >
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Preferenze Sensoriali e Tema Circadiano */}
      <div className="panel-card">
        <div className="card-title-with-icon">
          <Sliders size={18} />
          <h3 className="card-heading">Esperienza & Tema</h3>
        </div>

        <div className="prefs-grid">
          <div className="pref-row">
            <div>
              <strong>Tema visivo</strong>
              <span className="pref-hint">
                La modalità Notte Ambrata riduce la luce blu negli attacchi serali
              </span>
            </div>
            <select
              className="select-input"
              value={preferences.theme}
              onChange={(e) =>
                onUpdatePreferences({ theme: e.target.value as ThemePreference })
              }
            >
              <option value="auto">Auto (Circadiano)</option>
              <option value="light">Chiaro Salvia</option>
              <option value="dark-amber">Notte Ambrata</option>
            </select>
          </div>

          <label className="pref-row clickable-row">
            <div>
              <strong>Contesto automatico per fascia oraria</strong>
              <span className="pref-hint">Suggerisce Lavoro, Casa o Sera all&apos;apertura</span>
            </div>
            <input
              type="checkbox"
              checked={preferences.autoContextByHour}
              onChange={(e) =>
                onUpdatePreferences({ autoContextByHour: e.target.checked })
              }
            />
          </label>

          <label className="pref-row clickable-row">
            <div>
              <strong>Accordo armonico a fine timer</strong>
              <span className="pref-hint">Generato offline con Web Audio API</span>
            </div>
            <input
              type="checkbox"
              checked={preferences.chimeEnabled}
              onChange={(e) => onUpdatePreferences({ chimeEnabled: e.target.checked })}
            />
          </label>

          <label className="pref-row clickable-row">
            <div>
              <strong>Vibrazione aptica delicata</strong>
              <span className="pref-hint">Feedback tattile su respirazione e fine pausa</span>
            </div>
            <input
              type="checkbox"
              checked={preferences.hapticsEnabled}
              onChange={(e) => onUpdatePreferences({ hapticsEnabled: e.target.checked })}
            />
          </label>
        </div>
      </div>

      {/* Form Nuova Azione Personalizzata */}
      <div className="panel-card">
        <h3 className="card-heading">Crea azione personalizzata</h3>
        <form className="custom-form" onSubmit={handleCreateAction}>
          <div className="form-field">
            <label htmlFor="act-title">Titolo breve</label>
            <input
              id="act-title"
              type="text"
              required
              maxLength={70}
              placeholder="Es. Suona 5 minuti la chitarra"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="act-inst">Istruzione concreta (cosa fare subito)</label>
            <textarea
              id="act-inst"
              rows={2}
              required
              maxLength={240}
              placeholder="Es. Prendi la chitarra e ripeti un giro di accordi rilassante..."
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
            />
          </div>

          <div className="form-row-split">
            <div className="form-field">
              <label htmlFor="act-cat">Categoria</label>
              <select
                id="act-cat"
                className="select-input full-width"
                value={category}
                onChange={(e) => setCategory(e.target.value as ActionCategory)}
              >
                {(Object.keys(CATEGORY_META) as ActionCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_META[cat].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="act-dur">Durata: {durationMinutes} min</label>
              <input
                id="act-dur"
                type="range"
                min={2}
                max={15}
                step={1}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="form-field">
            <label>Contesti compatibili</label>
            <div className="context-checkboxes">
              {(['casa', 'lavoro', 'sera'] as ActionContext[]).map((ctx) => (
                <button
                  key={ctx}
                  type="button"
                  className={`chip-toggle ${contexts.includes(ctx) ? 'is-on' : ''}`}
                  onClick={() => toggleContextSelection(ctx)}
                >
                  {ctx === 'casa' ? 'A casa' : ctx === 'lavoro' ? 'Lavoro / Fuori' : 'Sera / Relax'}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="primary-btn">
            <Plus size={17} /> Aggiungi al catalogo
          </button>
        </form>
      </div>

      {/* Gestione Fine del Catalogo (64 + Custom) */}
      <div className="panel-card">
        <div className="catalog-header-row">
          <div>
            <h3 className="card-heading">
              Catalogo Azioni ({builtinActions.length + customActions.length})
            </h3>
            <span className="pref-hint">
              Silenzia le azioni che non rispecchiano le tue abitudini ({mutedSet.size} disattivate)
            </span>
          </div>
        </div>

        <div className="catalog-filters">
          <div className="search-input-wrap">
            <Search size={15} />
            <input
              type="search"
              placeholder="Cerca azione (es. tisana, squat, respiro)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="cat-filter-pills">
            {(['tutte', 'sensoriale', 'motorio', 'manuale', 'cognitivo'] as const).map((c) => (
              <button
                key={c}
                type="button"
                className={`mini-pill ${catFilter === c ? 'is-active' : ''}`}
                onClick={() => setCatFilter(c)}
              >
                {c === 'tutte' ? 'Tutte' : CATEGORY_META[c].shortLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="catalog-scroll-list">
          {combinedCatalog.map((item) => {
            const isMuted = mutedSet.has(item.id);
            return (
              <div
                key={item.id}
                className={`catalog-item ${isMuted ? 'is-muted' : ''}`}
              >
                <div className="catalog-item-info">
                  <div className="catalog-item-top">
                    <span className={`category-dot cat-${item.category}`} />
                    <strong>
                      {item.code ? `#${item.code} ` : ''}
                      {item.title}
                    </strong>
                    {item.isCustom && <span className="custom-tag">Custom</span>}
                    <span className="muted-inline">{item.durationMinutes}m</span>
                  </div>
                  <p>{item.instruction}</p>
                </div>

                <div className="catalog-item-actions">
                  <button
                    type="button"
                    className="icon-action-btn"
                    onClick={() => onToggleMuteAction(item.id)}
                    title={isMuted ? 'Riattiva azione' : 'Silenzia azione'}
                    aria-label={isMuted ? 'Riattiva azione' : 'Silenzia azione'}
                  >
                    {isMuted ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>

                  {item.isCustom && (
                    <button
                      type="button"
                      className="icon-delete-btn"
                      onClick={() => onDeleteCustomAction(item.id)}
                      title="Elimina azione personalizzata"
                      aria-label="Elimina azione personalizzata"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Backup, Ripristino JSON & Reset */}
      <div className="panel-card">
        <h3 className="card-heading">Privacy, Backup & Dati locali</h3>
        <p className="pref-hint">
          Tutti i tuoi dati restano solo sul tuo dispositivo (IndexedDB + copia locale). Esporta un
          file JSON per conservarli o trasferirli.
        </p>

        <div className="backup-actions-row">
          <button type="button" className="secondary-btn" onClick={handleExportJson}>
            <Download size={16} /> Esporta JSON
          </button>

          <button
            type="button"
            className="secondary-btn"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={16} /> Ripristina JSON
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            style={{ display: 'none' }}
            onChange={handleImportFile}
          />
        </div>

        <div className="danger-zone">
          {!confirmReset ? (
            <button
              type="button"
              className="danger-outline-btn"
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw size={15} /> Azzera tutti i dati locali
            </button>
          ) : (
            <div className="confirm-reset-box">
              <span>Confermi la cancellazione definitiva di storico e azioni custom?</span>
              <div className="confirm-reset-btns">
                <button
                  type="button"
                  className="danger-solid-btn"
                  onClick={() => {
                    onResetAllData();
                    setConfirmReset(false);
                    setStatusMessage({ type: 'ok', text: 'Tutti i dati locali sono stati azzerati.' });
                  }}
                >
                  Sì, cancella tutto
                </button>
                <button
                  type="button"
                  className="secondary-btn compact-btn"
                  onClick={() => setConfirmReset(false)}
                >
                  Annulla
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <CreditsFooter />
    </section>
  );
};
