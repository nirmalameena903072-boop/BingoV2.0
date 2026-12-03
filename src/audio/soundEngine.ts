/**
 * BINGO V 2.0 — Procedural Sound Engine (Web Audio API)
 * -----------------------------------------------------
 * No audio assets required. All SFX are synthesized at runtime with
 * oscillators + gain envelopes, keeping the bundle tiny and the
 * aesthetic consistent (short, dry, mechanical).
 *
 * Autoplay policy: the AudioContext is created/resumed on the first
 * user gesture (pointerdown / keydown) via `unlock()`.
 */

type Waveform = OscillatorType;

interface ToneOptions {
  frequency: number;
  duration: number;
  type?: Waveform;
  /** Peak gain 0..1. */
  volume?: number;
  /** Optional pitch glide target frequency. */
  slideTo?: number;
  /** Delay before the tone starts, in seconds. */
  delay?: number;
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = false;
  private unlocked = false;
  private listeners = new Set<(muted: boolean) => void>();

  /* ------------------------- public API -------------------------- */

  /** Attach the one-time gesture listeners that unlock audio. */
  init(): void {
    if (typeof window === 'undefined') return;
    const unlock = () => {
      this.unlock();
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
    };
    window.addEventListener('pointerdown', unlock, { once: false });
    window.addEventListener('keydown', unlock, { once: false });
    window.addEventListener('touchstart', unlock, { once: false });
  }

  /** Create/resume the AudioContext. Safe to call repeatedly. */
  unlock(): void {
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtor) return;
      this.ctx = new AudioCtor();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 1;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.unlocked = true;
  }

  isUnlocked(): boolean {
    return this.unlocked;
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(next: boolean): void {
    this.muted = next;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(
        next ? 0 : 1,
        this.ctx.currentTime,
      );
    }
    this.listeners.forEach((fn) => fn(next));
  }

  toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  /** Subscribe to mute changes (used by the HUD toggle). */
  onMuteChange(fn: (muted: boolean) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  /* ------------------------ named SFX ---------------------------- */

  /** Short, dry UI click — primary button presses. */
  playClick(): void {
    this.tone({
      frequency: 620,
      slideTo: 380,
      duration: 0.055,
      type: 'square',
      volume: 0.16,
    });
  }

  /** Very quiet high tick — hover / focus movement. */
  playHover(): void {
    this.tone({
      frequency: 1320,
      duration: 0.028,
      type: 'sine',
      volume: 0.045,
    });
  }

  /** Two-step rising confirmation — login success, queue found, etc. */
  playSuccess(): void {
    this.tone({
      frequency: 520,
      duration: 0.09,
      type: 'triangle',
      volume: 0.18,
    });
    this.tone({
      frequency: 780,
      duration: 0.12,
      type: 'triangle',
      volume: 0.18,
      delay: 0.085,
    });
  }

  /* ------------------------ internals ---------------------------- */

  private tone(options: ToneOptions): void {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx || !this.masterGain) return;

    const {
      frequency,
      duration,
      type = 'sine',
      volume = 0.15,
      slideTo,
      delay = 0,
    } = options;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(1, slideTo),
        now + duration,
      );
    }

    // Fast attack, exponential decay — mechanical, not musical.
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }
}

/** Singleton — import this everywhere. */
export const soundEngine = new SoundEngine();

export default soundEngine;