// Procedural Web Audio API arcade clip engine (zero external network assets)

const MUTE_STORAGE_KEY = 'stonegate_muted_v1';
const PENTATONIC_RATIOS = [1, 1.125, 1.25, 1.5, 1.667, 2, 2.25, 2.5];

export type SoundClipId =
  | 'turn_left'
  | 'turn_right'
  | 'match'
  | 'combo'
  | 'tier_up'
  | 'milestone'
  | 'hit'
  | 'game_over'
  | 'start'
  | 'pause';

interface ClipPlayOptions {
  playbackRate?: number;
  volume?: number;
  pan?: number;
  delay?: number;
}

export class GameAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private clipCache = new Map<SoundClipId, AudioBuffer>();
  private muted = false;

  constructor() {
    this.muted = this.loadMutedPreference();
  }

  private loadMutedPreference(): boolean {
    try {
      return localStorage.getItem(MUTE_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  }

  private saveMutedPreference(muted: boolean): void {
    try {
      localStorage.setItem(MUTE_STORAGE_KEY, muted ? '1' : '0');
    } catch {
      // Ignore storage failures
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.saveMutedPreference(muted);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : 0.85,
        this.ctx.currentTime,
        0.015,
      );
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    this.warmClipCache(ctx);
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.14;

      const masterGain = ctx.createGain();
      masterGain.gain.value = this.muted ? 0 : 0.85;

      masterGain.connect(compressor);
      compressor.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = masterGain;
      this.compressor = compressor;
    }
    return this.ctx;
  }

  private warmClipCache(ctx: AudioContext): void {
    if (this.clipCache.size > 0) return;
    const ids: SoundClipId[] = [
      'turn_left',
      'turn_right',
      'match',
      'combo',
      'tier_up',
      'milestone',
      'hit',
      'game_over',
      'start',
      'pause',
    ];
    for (const id of ids) {
      this.getOrBuildClip(ctx, id);
    }
  }

  private getOrBuildClip(ctx: AudioContext, id: SoundClipId): AudioBuffer {
    const cached = this.clipCache.get(id);
    if (cached) return cached;

    const buffer = this.synthesizeClipBuffer(ctx, id);
    this.clipCache.set(id, buffer);
    return buffer;
  }

  /**
   * Renders crisp, zero-latency PCM arcade sound clips into AudioBuffers.
   */
  private synthesizeClipBuffer(ctx: AudioContext, id: SoundClipId): AudioBuffer {
    const sr = ctx.sampleRate;

    const makeBuffer = (
      durationSec: number,
      sampleFn: (t: number, dtNorm: number, idx: number) => number,
    ): AudioBuffer => {
      const length = Math.max(1, Math.floor(sr * durationSec));
      const buf = ctx.createBuffer(1, length, sr);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < length; i++) {
        const t = i / sr;
        ch[i] = Math.max(-0.98, Math.min(0.98, sampleFn(t, i / length, i)));
      }
      return buf;
    };

    switch (id) {
      case 'turn_left':
      case 'turn_right': {
        const pitchOffset = id === 'turn_left' ? 0.94 : 1.06;
        return makeBuffer(0.11, (t) => {
          // Heavy carved-stone thud + crisp mechanical detent click + brief air sweep
          const envLow = Math.exp(-t * 36);
          const freqLow = (165 * pitchOffset) * Math.exp(-t * 11) + 52;
          const thud = Math.sin(2 * Math.PI * freqLow * t) * envLow * 0.52;

          const clickEnv = Math.exp(-t * 140);
          const click =
            Math.sin(2 * Math.PI * (520 * pitchOffset) * t) * clickEnv * 0.28;

          const sweepEnv = Math.sin(Math.min(1, t / 0.08) * Math.PI) * Math.exp(-t * 22);
          const whoosh = (Math.random() * 2 - 1) * sweepEnv * 0.1;

          return thud + click + whoosh;
        });
      }

      case 'match': {
        return makeBuffer(0.32, (t) => {
          // Bright arcade crystal bell + fifth harmonic + snappy transient pop
          const env = (1 - Math.exp(-t * 160)) * Math.exp(-t * 11.5);
          const fundamental = 392;
          const main = Math.sin(2 * Math.PI * fundamental * t);
          const fifth = Math.sin(2 * Math.PI * (fundamental * 1.5) * t) * 0.48;
          const octave = Math.sin(2 * Math.PI * (fundamental * 2) * t) * 0.25 * Math.exp(-t * 16);
          const pop =
            Math.sin(2 * Math.PI * (240 * Math.exp(-t * 25) + 110) * t) *
            Math.exp(-t * 65) *
            0.35;
          return (main * 0.55 + fifth + octave) * env + pop;
        });
      }

      case 'combo': {
        return makeBuffer(0.28, (t) => {
          // Sparkling dual-tone arcade combo chime (major third + octave shimmer)
          const notes = [587.33, 739.99, 880];
          let sum = 0;
          for (let n = 0; n < notes.length; n++) {
            const start = n * 0.032;
            if (t >= start) {
              const lt = t - start;
              const env = (1 - Math.exp(-lt * 180)) * Math.exp(-lt * 13);
              const f = notes[n];
              const tri =
                (2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * f * lt));
              const bell = Math.sin(2 * Math.PI * (f * 2) * lt) * 0.35;
              sum += (tri * 0.65 + bell) * env * 0.34;
            }
          }
          return sum;
        });
      }

      case 'tier_up': {
        return makeBuffer(0.45, (t) => {
          // Ascending 4-note arcade multiplier fanfare
          const notes = [440, 554.37, 659.25, 880];
          let sum = 0;
          for (let n = 0; n < notes.length; n++) {
            const start = n * 0.045;
            if (t >= start) {
              const lt = t - start;
              const env = (1 - Math.exp(-lt * 160)) * Math.exp(-lt * 9.5);
              const f = notes[n];
              const tri =
                (2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * f * lt));
              const shine = Math.sin(2 * Math.PI * (f * 2) * lt) * 0.3;
              sum += (tri * 0.72 + shine) * env * 0.32;
            }
          }
          return sum;
        });
      }

      case 'milestone': {
        return makeBuffer(0.54, (t) => {
          // Celebratory arcade milestone arpeggio
          const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
          let sum = 0;
          for (let n = 0; n < notes.length; n++) {
            const start = n * 0.042;
            if (t >= start) {
              const lt = t - start;
              const env = (1 - Math.exp(-lt * 150)) * Math.exp(-lt * 8.2);
              const f = notes[n];
              sum +=
                (Math.sin(2 * Math.PI * f * lt) * 0.75 +
                  Math.sin(2 * Math.PI * f * 1.5 * lt) * 0.25) *
                env *
                0.3;
            }
          }
          return sum;
        });
      }

      case 'hit': {
        return makeBuffer(0.28, (t) => {
          // Heavy monolith impact crunch + descending saw buzz + gravel burst
          const subEnv = Math.exp(-t * 14);
          const subFreq = 135 * Math.exp(-t * 9) + 38;
          const phase = 2 * Math.PI * subFreq * t;
          const saw = ((phase / Math.PI) % 2) - 1;
          const body =
            (Math.sin(phase) * 0.65 + saw * 0.35) * subEnv * 0.58;

          const noiseEnv = Math.exp(-t * 28);
          const crack = (Math.random() * 2 - 1) * noiseEnv * 0.42;
          return body + crack;
        });
      }

      case 'game_over': {
        return makeBuffer(0.75, (t) => {
          // Classic arcade descending synth cadence + deep monolith shatter rumble
          const notes = [349.23, 293.66, 246.94, 174.61];
          let sum = 0;
          for (let n = 0; n < notes.length; n++) {
            const start = n * 0.105;
            if (t >= start) {
              const lt = t - start;
              const isLast = n === notes.length - 1;
              const decay = isLast ? 5.2 : 9.5;
              const env = (1 - Math.exp(-lt * 110)) * Math.exp(-lt * decay);
              const f = notes[n] * (1 - lt * 0.14);
              const tri =
                (2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * f * lt));
              const sub = Math.sin(2 * Math.PI * (f * 0.5) * lt) * 0.45;
              sum += (tri * 0.65 + sub) * env * 0.42;
            }
          }
          const rumble = (Math.random() * 2 - 1) * Math.exp(-t * 6.5) * 0.16;
          return sum + rumble;
        });
      }

      case 'start': {
        return makeBuffer(0.34, (t) => {
          // Energetic upward arcade ready jingle
          const notes = [392.0, 523.25, 659.25];
          let sum = 0;
          for (let n = 0; n < notes.length; n++) {
            const start = n * 0.048;
            if (t >= start) {
              const lt = t - start;
              const env = (1 - Math.exp(-lt * 160)) * Math.exp(-lt * 10.5);
              const f = notes[n];
              const tri =
                (2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * f * lt));
              sum += (tri * 0.7 + Math.sin(2 * Math.PI * f * 2 * lt) * 0.25) * env * 0.36;
            }
          }
          return sum;
        });
      }

      case 'pause': {
        return makeBuffer(0.12, (t) => {
          const env = (1 - Math.exp(-t * 180)) * Math.exp(-t * 28);
          return Math.sin(2 * Math.PI * 520 * t) * env * 0.3;
        });
      }
    }
  }

  public playClip(id: SoundClipId, options: ClipPlayOptions = {}): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const buffer = this.getOrBuildClip(ctx, id);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    if (options.playbackRate !== undefined) {
      src.playbackRate.value = options.playbackRate;
    }

    const gain = ctx.createGain();
    gain.gain.value = options.volume ?? 1;

    const startTime = ctx.currentTime + (options.delay ?? 0);

    if (
      options.pan !== undefined &&
      options.pan !== 0 &&
      typeof ctx.createStereoPanner === 'function'
    ) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, options.pan));
      src.connect(gain);
      gain.connect(panner);
      panner.connect(this.masterGain);
    } else {
      src.connect(gain);
      gain.connect(this.masterGain);
    }

    src.start(startTime);
  }

  public playTurn(direction: 'left' | 'right'): void {
    this.playClip(direction === 'left' ? 'turn_left' : 'turn_right', {
      volume: 0.72,
      pan: direction === 'left' ? -0.35 : 0.35,
    });
  }

  public playFit(streak: number, side: 'left' | 'right' = 'right'): void {
    const ratio =
      PENTATONIC_RATIOS[
        Math.min(Math.max(0, streak - 1), PENTATONIC_RATIOS.length - 1)
      ];
    this.playClip('match', {
      playbackRate: ratio,
      volume: 0.78,
      pan: side === 'left' ? -0.2 : 0.2,
    });
  }

  public playCombo(multiplier: number, streak: number): void {
    const rate = 1 + Math.min(0.45, (multiplier - 2) * 0.1 + (streak % 5) * 0.02);
    this.playClip('combo', {
      playbackRate: rate,
      volume: 0.56,
      delay: 0.035,
    });
  }

  public playMilestone(): void {
    this.playClip('milestone', { volume: 0.72, delay: 0.03 });
  }

  public playTierUp(multiplier: number): void {
    const rate = 1 + Math.max(0, multiplier - 2) * 0.11;
    this.playClip('tier_up', {
      playbackRate: rate,
      volume: 0.75,
      delay: 0.025,
    });
  }

  public playHit(): void {
    this.playClip('hit', { volume: 0.88 });
  }

  public playGameOver(): void {
    this.playClip('hit', { volume: 0.65 });
    this.playClip('game_over', { volume: 0.9, delay: 0.08 });
  }

  public playStart(): void {
    this.playClip('start', { volume: 0.7 });
  }

  public playPause(resuming: boolean): void {
    this.playClip('pause', {
      playbackRate: resuming ? 1.25 : 0.85,
      volume: 0.55,
    });
  }

  public dispose(): void {
    this.clipCache.clear();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.compressor = null;
    }
  }
}
