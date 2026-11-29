// Procedural Web Audio API arcade clip & chill music engine (zero external network assets)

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
  | 'pause'
  | 'purchase'
  | 'victory'
  | 'boss_rumble'
  | 'boss_stun'
  | 'counter_launch'
  | 'boss_hit'
  | 'powerup'
  | 'shield_block'
  | 'boss_crumble'
  | 'gate_open'
  | 'mission_claim';

export type MusicMode = 'menu' | 'gameplay' | 'boss' | 'paused' | 'gameover';

interface ClipPlayOptions {
  playbackRate?: number;
  volume?: number;
  pan?: number;
  delay?: number;
}

// Main Menu: Dreamy Fmaj7 -> G6 -> Em7 -> Am9 ambient progression (Hz)
const MENU_CHORDS: number[][] = [
  [174.61, 261.63, 329.63, 440.0], // Fmaj7
  [196.0, 293.66, 329.63, 493.88], // G6
  [164.81, 246.94, 293.66, 392.0], // Em7
  [220.0, 261.63, 329.63, 493.88], // Am9
];
const MENU_ARP: number[] = [
  523.25, 659.25, 880.0, 659.25,
  587.33, 659.25, 987.77, 659.25,
  493.88, 587.33, 783.99, 587.33,
  523.25, 659.25, 987.77, 783.99,
];

// Gameplay: Chill rhythmic Dm9 -> Bbmaj7 -> Fmaj7 -> C6 progression (Hz)
const GAME_BASS: number[] = [73.42, 58.27, 87.31, 65.41]; // D2, Bb1, F2, C2
const GAME_CHORDS: number[][] = [
  [293.66, 349.23, 440.0, 523.25], // Dm7
  [233.08, 349.23, 440.0, 587.33], // Bbmaj7
  [261.63, 349.23, 440.0, 523.25], // Fmaj7/C
  [261.63, 329.63, 392.0, 440.0], // C6
];
const GAME_LEAD: number[] = [
  523.25, 0, 587.33, 659.25, 0, 587.33, 523.25, 440.0,
  587.33, 0, 659.25, 698.46, 0, 659.25, 587.33, 523.25,
  523.25, 0, 659.25, 880.0, 0, 783.99, 659.25, 587.33,
  523.25, 0, 440.0, 523.25, 0, 587.33, 659.25, 0,
];

// Boss Battle: Intense 136 BPM Em -> C -> D -> B7 heroic minor riff (Hz)
const BOSS_BASS: number[] = [82.41, 65.41, 73.42, 61.74]; // E2, C2, D2, B1
const BOSS_STABS: number[][] = [
  [164.81, 246.94, 329.63], // Em
  [130.81, 196.0, 261.63], // C
  [146.83, 220.0, 293.66], // D
  [123.47, 185.0, 246.94], // Bm/B
];
const BOSS_LEAD: number[] = [
  659.25, 0, 783.99, 659.25, 987.77, 0, 880.0, 783.99,
  659.25, 0, 783.99, 1046.5, 987.77, 0, 783.99, 659.25,
  587.33, 0, 739.99, 880.0, 783.99, 0, 739.99, 587.33,
  617.35, 0, 739.99, 987.77, 1174.66, 0, 987.77, 739.99,
];

export class GameAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicBusGain: GainNode | null = null;
  private menuGain: GainNode | null = null;
  private gameplayGain: GainNode | null = null;
  private bossGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;

  private clipCache = new Map<SoundClipId, AudioBuffer>();
  private muted = false;
  private musicMode: MusicMode = 'menu';
  private musicStep = 0;
  private nextNoteTime = 0;
  private schedulerTimer: number | null = null;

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
        muted ? 0 : 0.88,
        this.ctx.currentTime,
        0.02,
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
    this.startMusicScheduler();
  }

  public setMusicMode(mode: MusicMode): void {
    this.musicMode = mode;
    const ctx = this.ctx;
    if (
      !ctx ||
      !this.menuGain ||
      !this.gameplayGain ||
      !this.bossGain ||
      !this.musicBusGain ||
      !this.musicFilter
    ) {
      return;
    }

    const now = ctx.currentTime;
    if (mode === 'menu') {
      this.menuGain.gain.setTargetAtTime(1.0, now, 0.35);
      this.gameplayGain.gain.setTargetAtTime(0.0, now, 0.25);
      this.bossGain.gain.setTargetAtTime(0.0, now, 0.25);
      this.musicBusGain.gain.setTargetAtTime(0.24, now, 0.25);
      this.musicFilter.frequency.setTargetAtTime(1450, now, 0.35);
    } else if (mode === 'gameplay') {
      this.menuGain.gain.setTargetAtTime(0.0, now, 0.28);
      this.gameplayGain.gain.setTargetAtTime(1.0, now, 0.35);
      this.bossGain.gain.setTargetAtTime(0.0, now, 0.25);
      this.musicBusGain.gain.setTargetAtTime(0.23, now, 0.25);
      this.musicFilter.frequency.setTargetAtTime(2100, now, 0.35);
    } else if (mode === 'boss') {
      this.menuGain.gain.setTargetAtTime(0.0, now, 0.2);
      this.gameplayGain.gain.setTargetAtTime(0.0, now, 0.2);
      this.bossGain.gain.setTargetAtTime(1.0, now, 0.22);
      this.musicBusGain.gain.setTargetAtTime(0.3, now, 0.2);
      this.musicFilter.frequency.setTargetAtTime(3400, now, 0.25);
    } else if (mode === 'paused') {
      // Duck and warm-filter music while paused
      this.musicBusGain.gain.setTargetAtTime(0.11, now, 0.2);
      this.musicFilter.frequency.setTargetAtTime(650, now, 0.2);
    } else {
      // Fade music gently out on game over
      this.menuGain.gain.setTargetAtTime(0.0, now, 0.35);
      this.gameplayGain.gain.setTargetAtTime(0.0, now, 0.35);
      this.bossGain.gain.setTargetAtTime(0.0, now, 0.35);
      this.musicBusGain.gain.setTargetAtTime(0.0, now, 0.35);
    }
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
      masterGain.gain.value = this.muted ? 0 : 0.88;

      const sfxGain = ctx.createGain();
      sfxGain.gain.value = 1.0;

      const musicFilter = ctx.createBiquadFilter();
      musicFilter.type = 'lowpass';
      musicFilter.frequency.value = 1500;
      musicFilter.Q.value = 0.6;

      const musicBusGain = ctx.createGain();
      musicBusGain.gain.value = 0.24;

      const menuGain = ctx.createGain();
      menuGain.gain.value = this.musicMode === 'menu' ? 1.0 : 0.0;

      const gameplayGain = ctx.createGain();
      gameplayGain.gain.value = this.musicMode === 'gameplay' ? 1.0 : 0.0;

      const bossGain = ctx.createGain();
      bossGain.gain.value = this.musicMode === 'boss' ? 1.0 : 0.0;

      menuGain.connect(musicFilter);
      gameplayGain.connect(musicFilter);
      bossGain.connect(musicFilter);
      musicFilter.connect(musicBusGain);
      musicBusGain.connect(masterGain);

      sfxGain.connect(masterGain);
      masterGain.connect(compressor);
      compressor.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = masterGain;
      this.compressor = compressor;
      this.sfxGain = sfxGain;
      this.musicBusGain = musicBusGain;
      this.menuGain = menuGain;
      this.gameplayGain = gameplayGain;
      this.bossGain = bossGain;
      this.musicFilter = musicFilter;

      this.setMusicMode(this.musicMode);
    }
    return this.ctx;
  }

  private startMusicScheduler(): void {
    if (this.schedulerTimer !== null || !this.ctx) return;
    this.nextNoteTime = this.ctx.currentTime + 0.08;
    this.schedulerTimer = window.setInterval(() => {
      this.scheduleMusicAhead();
    }, 90);
  }

  private scheduleMusicAhead(): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    if (this.musicMode === 'paused' || this.musicMode === 'gameover') {
      this.nextNoteTime = ctx.currentTime + 0.08;
      return;
    }

    // Lookahead window 0.24s
    while (this.nextNoteTime < ctx.currentTime + 0.24) {
      const stepDur =
        this.musicMode === 'menu'
          ? 0.38
          : this.musicMode === 'boss'
            ? 0.21
            : 0.30;
      this.scheduleStep(this.musicStep, this.nextNoteTime, stepDur);
      this.nextNoteTime += stepDur;
      this.musicStep = (this.musicStep + 1) % 32;
    }
  }

  private scheduleStep(step: number, time: number, stepDur: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    // 1. Main Menu Chill Ambient Pad + Kalimba Plucks
    if (this.menuGain && this.musicMode === 'menu') {
      const chordIdx = Math.floor(step / 8) % MENU_CHORDS.length;
      const chord = MENU_CHORDS[chordIdx];

      // Warm sustained pad at the start of each 8-step bar
      if (step % 8 === 0) {
        for (let i = 0; i < chord.length; i++) {
          this.triggerMusicVoice(
            this.menuGain,
            'sine',
            chord[i],
            time,
            stepDur * 7.8,
            0.13,
            0.35,
          );
        }
      }

      // Soft twinkling bell/kalimba arpeggio
      const arpFreq = MENU_ARP[step % MENU_ARP.length];
      if (arpFreq > 0 && step % 2 === 0) {
        this.triggerMusicVoice(
          this.menuGain,
          'triangle',
          arpFreq,
          time,
          stepDur * 1.9,
          0.11,
          0.02,
        );
      }
    }

    // 2. Gameplay Chill Lo-Fi Groove (Warm Chords + Mellow Sub-Bass + Soft Melody)
    if (this.gameplayGain && this.musicMode === 'gameplay') {
      const bar = Math.floor(step / 8) % GAME_CHORDS.length;
      const stepInBar = step % 8;
      const chord = GAME_CHORDS[bar];

      // Gentle warm chord swell on beat 1 & off-beat push on step 5
      if (stepInBar === 0 || stepInBar === 5) {
        const dur = stepInBar === 0 ? stepDur * 4.2 : stepDur * 2.6;
        const amp = stepInBar === 0 ? 0.14 : 0.08;
        for (let i = 0; i < chord.length; i++) {
          this.triggerMusicVoice(
            this.gameplayGain,
            'triangle',
            chord[i],
            time,
            dur,
            amp,
            0.05,
          );
        }
      }

      // Warm sub-bass pulse on beats 0, 3, 6
      if (stepInBar === 0 || stepInBar === 3 || stepInBar === 6) {
        const bassFreq = GAME_BASS[bar];
        this.triggerMusicVoice(
          this.gameplayGain,
          'sine',
          bassFreq,
          time,
          stepDur * 2.1,
          0.26,
          0.015,
        );
      }

      // Soft chill melody notes
      const leadFreq = GAME_LEAD[step % GAME_LEAD.length];
      if (leadFreq > 0) {
        this.triggerMusicVoice(
          this.gameplayGain,
          'sine',
          leadFreq,
          time,
          stepDur * 1.5,
          0.12,
          0.02,
        );
      }

      // Subtle soft lo-fi kick on 0 and 4
      if (stepInBar === 0 || stepInBar === 4) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(95, time);
        osc.frequency.exponentialRampToValueAtTime(38, time + 0.11);
        g.gain.setValueAtTime(0.001, time);
        g.gain.linearRampToValueAtTime(0.24, time + 0.008);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
        osc.connect(g);
        g.connect(this.gameplayGain);
        osc.start(time);
        osc.stop(time + 0.16);
      }
    }

    // 3. Intense Boss Battle Theme (Driving Bass Ostinato + Dramatic Stabs + Urgent Lead)
    if (this.bossGain && this.musicMode === 'boss') {
      const bar = Math.floor(step / 8) % BOSS_STABS.length;
      const stepInBar = step % 8;
      const chord = BOSS_STABS[bar];

      // Driving 8th-note sawtooth/triangle bass ostinato
      const bassFreq = BOSS_BASS[bar] * (stepInBar % 2 === 1 ? 2 : 1);
      this.triggerMusicVoice(
        this.bossGain,
        'sawtooth',
        bassFreq,
        time,
        stepDur * 0.82,
        0.18,
        0.006,
      );

      // Heavy dramatic chord stabs on beats 0, 3, 6
      if (stepInBar === 0 || stepInBar === 3 || stepInBar === 6) {
        for (let i = 0; i < chord.length; i++) {
          this.triggerMusicVoice(
            this.bossGain,
            'sawtooth',
            chord[i],
            time,
            stepDur * 1.6,
            0.09,
            0.01,
          );
        }
      }

      // Urgent boss melody lead
      const leadFreq = BOSS_LEAD[step % BOSS_LEAD.length];
      if (leadFreq > 0) {
        this.triggerMusicVoice(
          this.bossGain,
          'triangle',
          leadFreq,
          time,
          stepDur * 1.15,
          0.16,
          0.008,
        );
      }

      // Punchy driving kick on 0, 2, 4, 6
      if (stepInBar % 2 === 0) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(125, time);
        osc.frequency.exponentialRampToValueAtTime(40, time + 0.1);
        g.gain.setValueAtTime(0.001, time);
        g.gain.linearRampToValueAtTime(0.32, time + 0.006);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
        osc.connect(g);
        g.connect(this.bossGain);
        osc.start(time);
        osc.stop(time + 0.13);
      }
    }
  }

  private triggerMusicVoice(
    target: AudioNode,
    type: OscillatorType,
    freq: number,
    time: number,
    duration: number,
    peakGain: number,
    attack: number,
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);

    const safeAttack = Math.min(attack, duration * 0.4);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(peakGain, time + safeAttack);
    g.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(g);
    g.connect(target);
    osc.start(time);
    osc.stop(time + duration + 0.03);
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
      'purchase',
      'victory',
      'boss_rumble',
      'boss_stun',
      'counter_launch',
      'boss_hit',
      'powerup',
      'shield_block',
      'boss_crumble',
      'gate_open',
      'mission_claim',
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
          const envLow = Math.exp(-t * 36);
          const freqLow = 165 * pitchOffset * Math.exp(-t * 11) + 52;
          const thud = Math.sin(2 * Math.PI * freqLow * t) * envLow * 0.52;

          const clickEnv = Math.exp(-t * 140);
          const click =
            Math.sin(2 * Math.PI * (520 * pitchOffset) * t) * clickEnv * 0.28;

          const sweepEnv =
            Math.sin(Math.min(1, t / 0.08) * Math.PI) * Math.exp(-t * 22);
          const whoosh = (Math.random() * 2 - 1) * sweepEnv * 0.1;

          return thud + click + whoosh;
        });
      }

      case 'match': {
        return makeBuffer(0.32, (t) => {
          const env = (1 - Math.exp(-t * 160)) * Math.exp(-t * 11.5);
          const fundamental = 392;
          const main = Math.sin(2 * Math.PI * fundamental * t);
          const fifth = Math.sin(2 * Math.PI * (fundamental * 1.5) * t) * 0.48;
          const octave =
            Math.sin(2 * Math.PI * (fundamental * 2) * t) *
            0.25 *
            Math.exp(-t * 16);
          const pop =
            Math.sin(2 * Math.PI * (240 * Math.exp(-t * 25) + 110) * t) *
            Math.exp(-t * 65) *
            0.35;
          return (main * 0.55 + fifth + octave) * env + pop;
        });
      }

      case 'combo': {
        return makeBuffer(0.28, (t) => {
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
          const subEnv = Math.exp(-t * 14);
          const subFreq = 135 * Math.exp(-t * 9) + 38;
          const phase = 2 * Math.PI * subFreq * t;
          const saw = ((phase / Math.PI) % 2) - 1;
          const body = (Math.sin(phase) * 0.65 + saw * 0.35) * subEnv * 0.58;

          const noiseEnv = Math.exp(-t * 28);
          const crack = (Math.random() * 2 - 1) * noiseEnv * 0.42;
          return body + crack;
        });
      }

      case 'game_over': {
        return makeBuffer(0.82, (t) => {
          const notes = [349.23, 293.66, 246.94, 174.61];
          let sum = 0;
          for (let n = 0; n < notes.length; n++) {
            const start = n * 0.11;
            if (t >= start) {
              const lt = t - start;
              const isLast = n === notes.length - 1;
              const decay = isLast ? 4.6 : 9.5;
              const env = (1 - Math.exp(-lt * 110)) * Math.exp(-lt * decay);
              const f = notes[n] * (1 - lt * 0.14);
              const tri =
                (2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * f * lt));
              const sub = Math.sin(2 * Math.PI * (f * 0.5) * lt) * 0.45;
              sum += (tri * 0.65 + sub) * env * 0.44;
            }
          }
          const rumble = (Math.random() * 2 - 1) * Math.exp(-t * 4.5) * 0.24;
          return sum + rumble;
        });
      }

      case 'start': {
        return makeBuffer(0.34, (t) => {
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
              sum +=
                (tri * 0.7 + Math.sin(2 * Math.PI * f * 2 * lt) * 0.25) *
                env *
                0.36;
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

      case 'purchase': {
        return makeBuffer(0.36, (t) => {
          const notes = [659.25, 987.77, 1318.51];
          let sum = 0;
          for (let n = 0; n < notes.length; n++) {
            const start = n * 0.04;
            if (t >= start) {
              const lt = t - start;
              const env = (1 - Math.exp(-lt * 200)) * Math.exp(-lt * 12);
              const f = notes[n];
              sum +=
                (Math.sin(2 * Math.PI * f * lt) * 0.72 +
                  Math.sin(2 * Math.PI * f * 2 * lt) * 0.25) *
                env *
                0.35;
            }
          }
          return sum;
        });
      }

      case 'victory': {
        return makeBuffer(0.88, (t) => {
          const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
          let sum = 0;
          for (let n = 0; n < notes.length; n++) {
            const start = n * 0.068;
            if (t >= start) {
              const lt = t - start;
              const isLast = n === notes.length - 1;
              const env =
                (1 - Math.exp(-lt * 160)) *
                Math.exp(-lt * (isLast ? 4.2 : 9.0));
              const f = notes[n];
              const tri =
                (2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * f * lt));
              sum +=
                (tri * 0.65 + Math.sin(2 * Math.PI * f * 2 * lt) * 0.25) *
                env *
                0.34;
            }
          }
          return sum;
        });
      }

      case 'boss_rumble': {
        return makeBuffer(1.15, (t) => {
          const env = Math.sin(Math.min(1, t / 0.25) * (Math.PI / 2)) * Math.exp(-t * 1.45);
          const sub = Math.sin(2 * Math.PI * (44 + Math.sin(t * 16) * 8) * t) * 0.62;
          const grind = (Math.random() * 2 - 1) * 0.36;
          return (sub + grind) * env;
        });
      }

      case 'boss_stun': {
        return makeBuffer(0.55, (t) => {
          const notes = [880, 659.25, 1174.66];
          let sum = 0;
          for (let n = 0; n < notes.length; n++) {
            const start = n * 0.055;
            if (t >= start) {
              const lt = t - start;
              const env = (1 - Math.exp(-lt * 180)) * Math.exp(-lt * 7.5);
              sum += Math.sin(2 * Math.PI * notes[n] * lt) * env * 0.36;
            }
          }
          return sum;
        });
      }

      case 'counter_launch': {
        return makeBuffer(0.32, (t) => {
          const env = (1 - Math.exp(-t * 150)) * Math.exp(-t * 9.5);
          const freq = 220 + t * 980;
          const beam = Math.sin(2 * Math.PI * freq * t) * 0.55;
          const punch = Math.sin(2 * Math.PI * 140 * Math.exp(-t * 18) * t) * 0.45;
          return (beam + punch) * env;
        });
      }

      case 'boss_hit': {
        return makeBuffer(0.58, (t) => {
          const env = Math.exp(-t * 6.5);
          const boom = Math.sin(2 * Math.PI * (120 * Math.exp(-t * 8) + 34) * t) * 0.68;
          const crunch = (Math.random() * 2 - 1) * Math.exp(-t * 16) * 0.44;
          const ring = Math.sin(2 * Math.PI * 440 * t) * Math.exp(-t * 12) * 0.2;
          return (boom + crunch + ring) * env;
        });
      }

      case 'powerup': {
        return makeBuffer(0.4, (t) => {
          const notes = [523.25, 659.25, 783.99, 1046.5];
          let sum = 0;
          for (let n = 0; n < notes.length; n++) {
            const start = n * 0.04;
            if (t >= start) {
              const lt = t - start;
              const env = (1 - Math.exp(-lt * 190)) * Math.exp(-lt * 10);
              const f = notes[n];
              sum +=
                (Math.sin(2 * Math.PI * f * lt) * 0.65 +
                  Math.sin(2 * Math.PI * f * 2 * lt) * 0.3) *
                env *
                0.3;
            }
          }
          return sum;
        });
      }

      case 'shield_block': {
        return makeBuffer(0.32, (t) => {
          const env = (1 - Math.exp(-t * 200)) * Math.exp(-t * 12);
          const chime = Math.sin(2 * Math.PI * (620 - t * 240) * t) * 0.55;
          const shimmer = Math.sin(2 * Math.PI * 1240 * t) * Math.exp(-t * 18) * 0.35;
          return (chime + shimmer) * env;
        });
      }

      case 'boss_crumble': {
        return makeBuffer(1.45, (t) => {
          const env = Math.sin(Math.min(1, t / 0.12) * (Math.PI / 2)) * Math.exp(-t * 1.4);
          const sub = Math.sin(2 * Math.PI * (62 * Math.exp(-t * 1.8) + 28) * t) * 0.6;
          const rocks = (Math.random() * 2 - 1) * (0.42 + 0.18 * Math.sin(t * 26));
          return (sub + rocks) * env;
        });
      }

      case 'gate_open': {
        return makeBuffer(0.95, (t) => {
          const notes = [392.0, 523.25, 659.25, 783.99];
          let sum = 0;
          for (let n = 0; n < notes.length; n++) {
            const start = n * 0.09;
            if (t >= start) {
              const lt = t - start;
              const env = (1 - Math.exp(-lt * 120)) * Math.exp(-lt * 4.5);
              sum += Math.sin(2 * Math.PI * notes[n] * lt) * env * 0.32;
            }
          }
          const stoneSlide =
            Math.sin(2 * Math.PI * (90 + t * 40) * t) *
            Math.exp(-t * 2.5) *
            0.22;
          return sum + stoneSlide;
        });
      }

      case 'mission_claim': {
        return makeBuffer(0.46, (t) => {
          const notes = [659.25, 783.99, 1046.5, 1318.51];
          let sum = 0;
          for (let n = 0; n < notes.length; n++) {
            const start = n * 0.045;
            if (t >= start) {
              const lt = t - start;
              const env = (1 - Math.exp(-lt * 200)) * Math.exp(-lt * 9.5);
              sum += Math.sin(2 * Math.PI * notes[n] * lt) * env * 0.32;
            }
          }
          return sum;
        });
      }
    }
  }

  public playClip(id: SoundClipId, options: ClipPlayOptions = {}): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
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
      panner.connect(this.sfxGain);
    } else {
      src.connect(gain);
      gain.connect(this.sfxGain);
    }

    src.start(startTime);
  }

  public playTurn(direction: 'left' | 'right'): void {
    this.playClip(direction === 'left' ? 'turn_left' : 'turn_right', {
      volume: 0.72,
      pan: direction === 'left' ? -0.35 : 0.35,
    });
  }

  public playFit(
    streak: number,
    side: 'left' | 'right' | 'boss' = 'right',
  ): void {
    const ratio =
      PENTATONIC_RATIOS[
        Math.min(Math.max(0, streak - 1), PENTATONIC_RATIOS.length - 1)
      ];
    this.playClip('match', {
      playbackRate: ratio,
      volume: 0.78,
      pan: side === 'left' ? -0.2 : side === 'right' ? 0.2 : 0,
    });
  }

  public playCombo(multiplier: number, streak: number): void {
    const rate =
      1 + Math.min(0.45, (multiplier - 2) * 0.1 + (streak % 5) * 0.02);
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
    this.playClip('hit', { volume: 0.75 });
    this.playClip('game_over', { volume: 0.95, delay: 0.08 });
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

  public playPurchase(): void {
    this.playClip('purchase', { volume: 0.78 });
  }

  public playVictory(): void {
    this.playClip('victory', { volume: 0.9 });
  }

  public playBossRumble(): void {
    this.playClip('boss_rumble', { volume: 0.86 });
  }

  public playBossStun(): void {
    this.playClip('boss_stun', { volume: 0.82 });
  }

  public playCounterLaunch(): void {
    this.playClip('counter_launch', { volume: 0.88 });
  }

  public playBossHit(): void {
    this.playClip('boss_hit', { volume: 0.96 });
  }

  public playPowerup(): void {
    this.playClip('powerup', { volume: 0.82 });
  }

  public playShieldBlock(): void {
    this.playClip('shield_block', { volume: 0.86 });
  }

  public playBossCrumble(): void {
    this.playClip('boss_crumble', { volume: 0.92 });
  }

  public playGateOpen(): void {
    this.playClip('gate_open', { volume: 0.88 });
  }

  public playMissionClaim(): void {
    this.playClip('mission_claim', { volume: 0.85 });
  }

  public dispose(): void {
    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    this.clipCache.clear();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.compressor = null;
      this.sfxGain = null;
      this.musicBusGain = null;
      this.menuGain = null;
      this.gameplayGain = null;
      this.bossGain = null;
      this.musicFilter = null;
    }
  }
}
