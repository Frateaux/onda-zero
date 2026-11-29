import { AmbientSoundType } from '../types';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

/**
 * Suona un accordo caldo e morbido (Do maj9 a temperamento dolce) a fine sessione,
 * generato interamente tramite Web Audio API (zero byte esterni).
 */
export function playCompletionChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const freqs = [261.63, 329.63, 392.0, 493.88, 587.33]; // C4, E4, G4, B4, D5

  freqs.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.09);

    const start = now + idx * 0.09;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.075 / (1 + idx * 0.18), start + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 2.6);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + 2.7);
  });
}

/**
 * Sintetizzatore procedurale per paesaggio sonoro rilassante durante il timer:
 * - 'ocean': onda marina lenta modulata da un LFO a 0.11 Hz (~9 secondi per onda)
 * - 'warm-noise': rumore marrone morbido filtrato passa-basso per schermare le distrazioni
 */
class ProceduralAmbientEngine {
  private source: AudioBufferSourceNode | null = null;
  private masterGain: GainNode | null = null;
  private lfo: OscillatorNode | null = null;
  private currentType: AmbientSoundType = 'none';

  public start(type: AmbientSoundType): void {
    if (type === 'none') {
      this.stop();
      return;
    }
    if (this.currentType === type && this.source) {
      return;
    }
    this.stop();

    const ctx = getAudioContext();
    if (!ctx) return;

    // Genera 4 secondi di rumore browniano morbido in loop continuo
    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.025 * white) / 1.025;
      lastOut = data[i];
      data[i] *= 2.8;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(type === 'ocean' ? 520 : 320, ctx.currentTime);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(type === 'ocean' ? 0.065 : 0.045, ctx.currentTime + 1.2);

    if (type === 'ocean') {
      const waveGain = ctx.createGain();
      waveGain.gain.setValueAtTime(0.65, ctx.currentTime);

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.11, ctx.currentTime);

      const lfoDepth = ctx.createGain();
      lfoDepth.gain.setValueAtTime(0.35, ctx.currentTime);

      lfo.connect(lfoDepth);
      lfoDepth.connect(waveGain.gain);

      const lfoFilterDepth = ctx.createGain();
      lfoFilterDepth.gain.setValueAtTime(260, ctx.currentTime);
      lfo.connect(lfoFilterDepth);
      lfoFilterDepth.connect(filter.frequency);

      noise.connect(filter);
      filter.connect(waveGain);
      waveGain.connect(masterGain);
      masterGain.connect(ctx.destination);

      lfo.start();
      this.lfo = lfo;
    } else {
      noise.connect(filter);
      filter.connect(masterGain);
      masterGain.connect(ctx.destination);
    }

    noise.start();
    this.source = noise;
    this.masterGain = masterGain;
    this.currentType = type;
  }

  public stop(): void {
    const ctx = sharedAudioCtx;
    if (this.masterGain && ctx) {
      try {
        const g = this.masterGain;
        const src = this.source;
        const lfo = this.lfo;
        const now = ctx.currentTime;
        g.gain.cancelScheduledValues(now);
        g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), now);
        g.gain.linearRampToValueAtTime(0.0001, now + 0.35);
        setTimeout(() => {
          try {
            src?.stop();
            src?.disconnect();
            lfo?.stop();
            lfo?.disconnect();
            g.disconnect();
          } catch {
            // già fermato
          }
        }, 400);
      } catch {
        // fallback immediato
      }
    }
    this.source = null;
    this.masterGain = null;
    this.lfo = null;
    this.currentType = 'none';
  }
}

export const ambientAudio = new ProceduralAmbientEngine();
