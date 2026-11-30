const API_BASE = 'https://abacus.jasoncameron.dev';
const NAMESPACE = 'frateaux-onda-zero-v1';
const KEY_UNIQUE = 'unique_visitors';
const KEY_TOTAL = 'total_opens';

const LS_UNIQUE_FLAG = 'oz_unique_counted_v1';
const LS_OWNER_IGNORE = 'oz_owner_ignore_v1';

let bootVisitRecorded = false;

export interface GlobalTelemetryStats {
  uniqueVisitors: number;
  totalOpens: number;
  fetchedAt: number;
}

export function isOwnerDeviceIgnored(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(LS_OWNER_IGNORE) === '1';
  } catch {
    return false;
  }
}

export function setOwnerDeviceIgnored(ignored: boolean): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (ignored) {
      localStorage.setItem(LS_OWNER_IGNORE, '1');
    } else {
      localStorage.removeItem(LS_OWNER_IGNORE);
    }
  } catch {
    // Ignora errori storage ristretto
  }
}

async function hitCounter(key: string): Promise<number | null> {
  try {
    const res = await fetch(`${API_BASE}/hit/${NAMESPACE}/${key}`, {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { value?: number };
    return typeof data.value === 'number' ? data.value : null;
  } catch {
    // Offline o rete assente: fallisce in totale silenzio
    return null;
  }
}

async function getCounter(key: string): Promise<number> {
  try {
    const res = await fetch(`${API_BASE}/get/${NAMESPACE}/${key}`, {
      method: 'GET',
      cache: 'no-store',
    });
    if (res.status === 404) return 0;
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { value?: number };
    return typeof data.value === 'number' ? data.value : 0;
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('HTTP')) {
      throw err;
    }
    throw new Error('Connessione internet assente o servizio non raggiungibile.');
  }
}

/**
 * Registra in background (non bloccante, zero cookie, zero dati personali):
 * - +1 su `total_opens` a ogni avvio reale dell'app
 * - +1 su `unique_visitors` solo la prima volta in assoluto su questo dispositivo/browser
 */
export function recordAnonymousAppOpen(): void {
  if (bootVisitRecorded) return;
  bootVisitRecorded = true;

  if (typeof navigator !== 'undefined' && /bot|crawler|spider|crawling/i.test(navigator.userAgent)) {
    return;
  }

  // Se il proprietario ha escluso il proprio dispositivo, non gonfia i numeri
  if (isOwnerDeviceIgnored()) {
    return;
  }

  // 1. Incrementa aperture totali
  void hitCounter(KEY_TOTAL);

  // 2. Incrementa visitatori unici solo se non ancora conteggiato su questo browser
  let alreadyCountedUnique = false;
  try {
    alreadyCountedUnique =
      typeof localStorage !== 'undefined' && localStorage.getItem(LS_UNIQUE_FLAG) === '1';
  } catch {
    alreadyCountedUnique = true;
  }

  if (!alreadyCountedUnique) {
    void hitCounter(KEY_UNIQUE).then((val) => {
      if (val !== null) {
        try {
          localStorage.setItem(LS_UNIQUE_FLAG, '1');
        } catch {
          // Ignora
        }
      }
    });
  }
}

/**
 * Legge i contatori globali SENZA incrementarli (per il pannello privato dell'autore).
 */
export async function fetchGlobalTelemetryStats(): Promise<GlobalTelemetryStats> {
  const [uniqueVisitors, totalOpens] = await Promise.all([
    getCounter(KEY_UNIQUE),
    getCounter(KEY_TOTAL),
  ]);

  return {
    uniqueVisitors,
    totalOpens,
    fetchedAt: Date.now(),
  };
}
