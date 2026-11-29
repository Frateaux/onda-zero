export function triggerHaptic(enabled: boolean, pattern: number | number[] = 35): void {
  if (!enabled) return;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Non supportato (es. desktop o iOS Safari)
  }
}

interface WakeLockSentinelLike {
  released: boolean;
  release: () => Promise<void>;
}

class ScreenWakeManager {
  private sentinel: WakeLockSentinelLike | null = null;
  private shouldKeepAwake = false;

  constructor() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && this.shouldKeepAwake) {
          void this.acquire();
        }
      });
    }
  }

  public async acquire(): Promise<boolean> {
    this.shouldKeepAwake = true;
    try {
      const nav = navigator as Navigator & {
        wakeLock?: { request: (type: 'screen') => Promise<WakeLockSentinelLike> };
      };
      if (nav.wakeLock && (!this.sentinel || this.sentinel.released)) {
        this.sentinel = await nav.wakeLock.request('screen');
        return true;
      }
      return Boolean(this.sentinel && !this.sentinel.released);
    } catch {
      return false;
    }
  }

  public async release(): Promise<void> {
    this.shouldKeepAwake = false;
    try {
      if (this.sentinel && !this.sentinel.released) {
        await this.sentinel.release();
      }
    } catch {
      // Ignora errori di rilascio
    } finally {
      this.sentinel = null;
    }
  }
}

export const screenWakeLock = new ScreenWakeManager();

export function formatTimeMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatDurationHuman(totalSeconds: number): string {
  const mins = Math.round(totalSeconds / 60);
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${h}h ${rem}m` : `${h}h`;
}
