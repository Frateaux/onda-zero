import React, { useEffect, useMemo, useState } from 'react';
import { BarChart3, BookOpen, Compass, Moon, Settings2, Sun, Waves } from 'lucide-react';
import {
  ActionItem,
  AppStateData,
  ContextFilter,
  SessionRecord,
  UserPreferences,
} from './types';
import { BUILTIN_ACTIONS } from './data/catalog';
import {
  createEmptyState,
  loadAppState,
  requestPersistentStorage,
  saveAppState,
} from './storage/db';
import { suggestContextForDate } from './engine/selector';
import { ActionView } from './components/ActionView';
import { StatsView } from './components/StatsView';
import { ManageView } from './components/ManageView';
import { ScienceView } from './components/ScienceView';
import { OwnerTelemetryModal } from './components/OwnerTelemetryModal';
import { recordAnonymousAppOpen } from './utils/telemetry';

type NavTab = 'azione' | 'statistiche' | 'scienza' | 'gestione';

function buildDemoSessions(): SessionRecord[] {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  return [
    {
      id: 'demo-1',
      actionId: 'act-49',
      actionTitle: 'Respirazione 4-7-8',
      category: 'cognitivo',
      contextSelected: 'sera',
      timestamp: now - 0.2 * day,
      timeSlot: 'sera',
      plannedSeconds: 180,
      surfedSeconds: 180,
      outcome: 'superata',
      haltTrigger: 'stress',
      note: 'Dopo giornata intensa al PC',
    },
    {
      id: 'demo-2',
      actionId: 'act-02',
      actionTitle: 'Acqua frizzante molto fredda',
      category: 'sensoriale',
      contextSelected: 'lavoro',
      timestamp: now - 1.1 * day,
      timeSlot: 'pomeriggio',
      plannedSeconds: 180,
      surfedSeconds: 175,
      outcome: 'superata',
      haltTrigger: 'noia',
    },
    {
      id: 'demo-3',
      actionId: 'act-01',
      actionTitle: 'Spazzolino alla menta forte',
      category: 'sensoriale',
      contextSelected: 'sera',
      timestamp: now - 2.0 * day,
      timeSlot: 'sera',
      plannedSeconds: 180,
      surfedSeconds: 180,
      outcome: 'superata',
      haltTrigger: 'abitudine',
      note: 'Davanti alla serie TV',
    },
    {
      id: 'demo-4',
      actionId: 'act-20',
      actionTitle: 'Stretching collo e spalle',
      category: 'motorio',
      contextSelected: 'lavoro',
      timestamp: now - 3.3 * day,
      timeSlot: 'pomeriggio',
      plannedSeconds: 240,
      surfedSeconds: 210,
      outcome: 'meglio',
      haltTrigger: 'stanchezza',
    },
    {
      id: 'demo-5',
      actionId: 'act-34',
      actionTitle: 'Pulisci lo schermo e la scrivania',
      category: 'manuale',
      contextSelected: 'casa',
      timestamp: now - 4.2 * day,
      timeSlot: 'mattina',
      plannedSeconds: 300,
      surfedSeconds: 260,
      outcome: 'superata',
      haltTrigger: 'noia',
    },
    {
      id: 'demo-6',
      actionId: 'act-50',
      actionTitle: "Urge Surfing (Osserva l'onda)",
      category: 'cognitivo',
      contextSelected: 'casa',
      timestamp: now - 5.4 * day,
      timeSlot: 'pomeriggio',
      plannedSeconds: 300,
      surfedSeconds: 140,
      outcome: 'fame_vera',
      note: 'Saltato pranzo, fame reale',
    },
  ];
}

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('azione');
  const [appState, setAppState] = useState<AppStateData>(() => createEmptyState());
  const [hydrated, setHydrated] = useState<boolean>(false);
  const [contextFilter, setContextFilter] = useState<ContextFilter>(() =>
    suggestContextForDate(new Date())
  );
  const [autoStartSignal, setAutoStartSignal] = useState<number>(0);
  const [ownerModalFromUrl, setOwnerModalFromUrl] = useState<boolean>(false);

  // Caricamento iniziale da IndexedDB + controllo parametri URL (scorciatoie PWA)
  useEffect(() => {
    let mounted = true;
    void requestPersistentStorage();

    const initialParams = new URLSearchParams(window.location.search);
    const isOwnerQuery = initialParams.get('owner') === '1';
    if (!isOwnerQuery) {
      recordAnonymousAppOpen();
    } else {
      setOwnerModalFromUrl(true);
    }

    loadAppState().then((loaded) => {
      if (!mounted) return;
      setAppState(loaded);

      const params = new URLSearchParams(window.location.search);
      const urlCtx = params.get('ctx');
      const urlAuto = params.get('autostart');

      if (urlCtx === 'casa' || urlCtx === 'lavoro' || urlCtx === 'sera' || urlCtx === 'tutti') {
        setContextFilter(urlCtx);
      } else if (loaded.preferences.autoContextByHour) {
        setContextFilter(suggestContextForDate(new Date()));
      } else {
        setContextFilter('tutti');
      }

      setHydrated(true);

      if (urlAuto === '1') {
        setAutoStartSignal(Date.now());
        // Pulisce la query string senza ricaricare
        window.history.replaceState({}, '', window.location.pathname);
      } else if (params.get('owner') === '1') {
        window.history.replaceState({}, '', window.location.pathname);
      }
    });

    return () => {
      mounted = false;
    };
  }, []);

  // Salvataggio automatico a ogni modifica dopo l'idratazione
  useEffect(() => {
    if (!hydrated) return;
    void saveAppState(appState);
  }, [appState, hydrated]);

  // Risoluzione tema (Auto circadiano vs esplicito)
  const resolvedDark = useMemo(() => {
    const pref = appState.preferences.theme;
    if (pref === 'dark-amber') return true;
    if (pref === 'light') return false;
    const hour = new Date().getHours();
    const isNightHour = hour >= 20 || hour < 6;
    const osDark =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    return isNightHour || osDark;
  }, [appState.preferences.theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolvedDark ? 'dark-amber' : 'light');
  }, [resolvedDark]);

  const allActions = useMemo(
    () => [...appState.customActions, ...BUILTIN_ACTIONS],
    [appState.customActions]
  );

  const updatePreferences = (patch: Partial<UserPreferences>) => {
    setAppState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  };

  const toggleQuickTheme = () => {
    updatePreferences({ theme: resolvedDark ? 'light' : 'dark-amber' });
  };

  const recordActionDrawn = (actionId: string) => {
    setAppState((prev) => {
      const nextRecent = [
        actionId,
        ...prev.recentActionIds.filter((id) => id !== actionId),
      ].slice(0, 6);
      return { ...prev, recentActionIds: nextRecent };
    });
  };

  const completeSession = (recordWithoutId: Omit<SessionRecord, 'id'>) => {
    const id = `ses-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const fullRecord: SessionRecord = { id, ...recordWithoutId };
    setAppState((prev) => ({
      ...prev,
      sessions: [fullRecord, ...prev.sessions],
    }));
  };

  const deleteSession = (id: string) => {
    setAppState((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== id),
    }));
  };

  const addCustomAction = (draft: Omit<ActionItem, 'id' | 'isCustom'>) => {
    const newItem: ActionItem = {
      ...draft,
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      isCustom: true,
    };
    setAppState((prev) => ({
      ...prev,
      customActions: [newItem, ...prev.customActions],
    }));
  };

  const deleteCustomAction = (id: string) => {
    setAppState((prev) => ({
      ...prev,
      customActions: prev.customActions.filter((a) => a.id !== id),
      preferences: {
        ...prev.preferences,
        mutedActionIds: prev.preferences.mutedActionIds.filter((m) => m !== id),
      },
    }));
  };

  const toggleMuteAction = (id: string) => {
    setAppState((prev) => {
      const cur = prev.preferences.mutedActionIds;
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
      return {
        ...prev,
        preferences: { ...prev.preferences, mutedActionIds: next },
      };
    });
  };

  const loadDemoSessions = () => {
    setAppState((prev) => ({
      ...prev,
      sessions: [...buildDemoSessions(), ...prev.sessions],
    }));
  };

  return (
    <div className="app-shell">
      <header className="top-header no-print">
        <div className="brand-block" onClick={() => setActiveTab('azione')} role="button" tabIndex={0}>
          <span className="brand-logo" aria-hidden="true">
            <Waves size={20} />
          </span>
          <div>
            <h1 className="brand-name">Onda Zero</h1>
            <span className="brand-tagline">Pausa gentile · Offline</span>
          </div>
        </div>

        <button
          type="button"
          className="theme-icon-btn"
          onClick={toggleQuickTheme}
          aria-label={resolvedDark ? 'Passa al tema chiaro' : 'Passa al tema notte ambrato'}
          title={resolvedDark ? 'Tema Chiaro Salvia' : 'Tema Notte Ambrata (zero luce blu)'}
        >
          {resolvedDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </header>

      <main className="main-content">
        {activeTab === 'azione' && (
          <ActionView
            allActions={allActions}
            sessions={appState.sessions}
            recentActionIds={appState.recentActionIds}
            contextFilter={contextFilter}
            onChangeContext={setContextFilter}
            preferences={appState.preferences}
            onUpdatePreferences={updatePreferences}
            onRecordActionDrawn={recordActionDrawn}
            onCompleteSession={completeSession}
            autoStartSignal={autoStartSignal}
          />
        )}

        {activeTab === 'statistiche' && (
          <StatsView
            sessions={appState.sessions}
            onDeleteSession={deleteSession}
            onLoadDemoSessions={loadDemoSessions}
          />
        )}

        {activeTab === 'scienza' && <ScienceView />}

        {activeTab === 'gestione' && (
          <ManageView
            builtinActions={BUILTIN_ACTIONS}
            customActions={appState.customActions}
            preferences={appState.preferences}
            fullState={appState}
            onUpdatePreferences={updatePreferences}
            onAddCustomAction={addCustomAction}
            onDeleteCustomAction={deleteCustomAction}
            onToggleMuteAction={toggleMuteAction}
            onImportState={(imported) => setAppState(imported)}
            onResetAllData={() => setAppState(createEmptyState())}
          />
        )}
      </main>

      <nav className="bottom-nav no-print" aria-label="Navigazione principale">
        <button
          type="button"
          className={`nav-tab ${activeTab === 'azione' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('azione')}
        >
          <Compass size={20} />
          <span>Azione</span>
        </button>

        <button
          type="button"
          className={`nav-tab ${activeTab === 'statistiche' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('statistiche')}
        >
          <BarChart3 size={20} />
          <span>Statistiche</span>
        </button>

        <button
          type="button"
          className={`nav-tab ${activeTab === 'scienza' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('scienza')}
        >
          <BookOpen size={20} />
          <span>Scienza</span>
        </button>

        <button
          type="button"
          className={`nav-tab ${activeTab === 'gestione' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('gestione')}
        >
          <Settings2 size={20} />
          <span>Gestione</span>
        </button>
      </nav>

      <OwnerTelemetryModal
        isOpen={ownerModalFromUrl}
        onClose={() => setOwnerModalFromUrl(false)}
      />
    </div>
  );
};
