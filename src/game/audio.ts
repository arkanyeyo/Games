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
  | 'boss_roar'
  | 'boss_stun'
  | 'counter_launch'
  | 'boss_hit'
  | 'powerup'
  | 'shield_block'
  | 'boss_crumble'
  | 'gate_open'
  | 'mission_claim'
  | 'jump'
  | 'shockwave_slam'
  | 'ice_freeze'
  | 'ice_thaw'
  | 'fireball'
  | 'shark_launch'
  | 'lightning'
  | 'hydra_split'
  | 'tail_whip'
  | 'boss_enrage';

export const DUBSTEP_BPM = 108;
export const DUBSTEP_BEAT_SEC = 60 / DUBSTEP_BPM;
export const DUBSTEP_STEP_SEC = DUBSTEP_BEAT_SEC / 2;

export type MusicMode =
  | 'menu'
  | 'gameplay'
  | 'boss'
  | 'minigame'
  | 'paused'
  | 'gameover';

interface ClipPlayOptions {
  playbackRate?: number;
  volume?: number;
  pan?: number;
  delay?: number;
}

const SEMITONE_SHIFTS = [0, 2, -2, 3, -3, 5, -5, 7];

function transposeFreq(freq: number, semitones: number): number {
  if (freq <= 0 || semitones === 0) return freq;
  return freq * Math.pow(2, semitones / 12);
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

interface GameplayTrack {
  stepDur: number;
  leadWave: OscillatorType;
  bass: number[];
  chords: number[][];
  lead: number[];
  kickSteps: number[];
}

const GAMEPLAY_TRACKS: GameplayTrack[] = [
  {
    // 1. Emerald Chill: Dm9 -> Bbmaj7 -> Fmaj7 -> C6
    stepDur: 0.35,
    leadWave: 'sine',
    bass: [73.42, 58.27, 87.31, 65.41],
    chords: [
      [293.66, 349.23, 440.0, 523.25],
      [233.08, 349.23, 440.0, 587.33],
      [261.63, 349.23, 440.0, 523.25],
      [261.63, 329.63, 392.0, 440.0],
    ],
    lead: [
      523.25, 0, 587.33, 659.25, 0, 587.33, 523.25, 440.0,
      587.33, 0, 659.25, 698.46, 0, 659.25, 587.33, 523.25,
      523.25, 0, 659.25, 880.0, 0, 783.99, 659.25, 587.33,
      523.25, 0, 440.0, 523.25, 0, 587.33, 659.25, 0,
    ],
    kickSteps: [0, 4],
  },
  {
    // 2. Sunset Drift: Am7 -> Fmaj7 -> Cmaj7 -> G6
    stepDur: 0.38,
    leadWave: 'triangle',
    bass: [110.0, 87.31, 65.41, 98.0],
    chords: [
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 261.63, 329.63, 440.0],
      [261.63, 329.63, 392.0, 493.88],
      [196.0, 293.66, 329.63, 493.88],
    ],
    lead: [
      659.25, 523.25, 0, 783.99, 659.25, 0, 587.33, 523.25,
      440.0, 523.25, 659.25, 0, 523.25, 0, 440.0, 392.0,
      523.25, 659.25, 783.99, 0, 880.0, 783.99, 659.25, 0,
      587.33, 659.25, 783.99, 587.33, 493.88, 0, 440.0, 0,
    ],
    kickSteps: [0, 3, 5],
  },
  {
    // 3. Sakura Breeze: Em9 -> Cmaj7 -> Am9 -> B7sus4
    stepDur: 0.37,
    leadWave: 'sine',
    bass: [82.41, 65.41, 55.0, 61.74],
    chords: [
      [246.94, 329.63, 392.0, 493.88],
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 493.88],
      [246.94, 329.63, 369.99, 440.0],
    ],
    lead: [
      783.99, 0, 659.25, 587.33, 659.25, 0, 493.88, 0,
      523.25, 659.25, 783.99, 0, 987.77, 783.99, 659.25, 0,
      587.33, 0, 659.25, 783.99, 880.0, 0, 783.99, 659.25,
      739.99, 659.25, 587.33, 0, 493.88, 587.33, 659.25, 0,
    ],
    kickSteps: [0, 4, 6],
  },
  {
    // 4. Glacier Calm: Cm9 -> Abmaj7 -> Ebmaj7 -> Bb6
    stepDur: 0.4,
    leadWave: 'triangle',
    bass: [65.41, 103.83, 77.78, 58.27],
    chords: [
      [261.63, 311.13, 392.0, 466.16],
      [207.65, 261.63, 311.13, 392.0],
      [311.13, 392.0, 466.16, 587.33],
      [233.08, 293.66, 349.23, 392.0],
    ],
    lead: [
      587.33, 0, 622.25, 783.99, 0, 622.25, 587.33, 466.16,
      523.25, 587.33, 622.25, 0, 783.99, 0, 622.25, 523.25,
      466.16, 0, 587.33, 622.25, 783.99, 0, 932.33, 783.99,
      698.46, 622.25, 587.33, 0, 466.16, 523.25, 0, 0,
    ],
    kickSteps: [0, 4],
  },
  {
    // 5. Lagoon Groove: Gm9 -> Ebmaj7 -> Bbmaj7 -> F6
    stepDur: 0.36,
    leadWave: 'sine',
    bass: [98.0, 77.78, 58.27, 87.31],
    chords: [
      [196.0, 293.66, 349.23, 440.0],
      [233.08, 311.13, 392.0, 466.16],
      [233.08, 293.66, 349.23, 440.0],
      [261.63, 349.23, 392.0, 440.0],
    ],
    lead: [
      783.99, 698.46, 587.33, 0, 698.46, 783.99, 880.0, 0,
      932.33, 783.99, 698.46, 587.33, 0, 622.25, 698.46, 0,
      587.33, 698.46, 880.0, 0, 932.33, 880.0, 783.99, 698.46,
      659.25, 587.33, 523.25, 0, 440.0, 523.25, 587.33, 0,
    ],
    kickSteps: [0, 3, 6],
  },
  {
    // 6. Cosmic Temple: F#m7 -> Dmaj7 -> Amaj7 -> E6
    stepDur: 0.39,
    leadWave: 'triangle',
    bass: [92.5, 73.42, 110.0, 82.41],
    chords: [
      [220.0, 277.18, 329.63, 369.99],
      [220.0, 277.18, 293.66, 369.99],
      [220.0, 277.18, 329.63, 415.3],
      [246.94, 329.63, 369.99, 415.3],
    ],
    lead: [
      554.37, 0, 659.25, 739.99, 0, 830.61, 739.99, 659.25,
      587.33, 659.25, 739.99, 0, 880.0, 739.99, 659.25, 554.37,
      659.25, 0, 830.61, 880.0, 987.77, 0, 880.0, 830.61,
      739.99, 659.25, 554.37, 0, 493.88, 554.37, 659.25, 0,
    ],
    kickSteps: [0, 4],
  },
];

interface BossTrack {
  stepDur: number;
  bass: number[];
  stabs: number[][];
  lead: number[];
}

const BOSS_TRACKS: BossTrack[] = [
  {
    // Em -> C -> D -> Bm
    stepDur: 0.25,
    bass: [82.41, 65.41, 73.42, 61.74],
    stabs: [
      [164.81, 246.94, 329.63],
      [130.81, 196.0, 261.63],
      [146.83, 220.0, 293.66],
      [123.47, 185.0, 246.94],
    ],
    lead: [
      659.25, 0, 783.99, 659.25, 987.77, 0, 880.0, 783.99,
      659.25, 0, 783.99, 1046.5, 987.77, 0, 783.99, 659.25,
      587.33, 0, 739.99, 880.0, 783.99, 0, 739.99, 587.33,
      617.35, 0, 739.99, 987.77, 1174.66, 0, 987.77, 739.99,
    ],
  },
  {
    // Dm -> Bb -> Gm -> A
    stepDur: 0.26,
    bass: [73.42, 58.27, 98.0, 55.0],
    stabs: [
      [146.83, 220.0, 293.66],
      [116.54, 174.61, 233.08],
      [196.0, 233.08, 293.66],
      [164.81, 220.0, 277.18],
    ],
    lead: [
      587.33, 0, 698.46, 880.0, 783.99, 0, 698.46, 587.33,
      698.46, 0, 880.0, 932.33, 880.0, 0, 698.46, 587.33,
      587.33, 783.99, 932.33, 0, 1046.5, 932.33, 783.99, 0,
      880.0, 830.61, 698.46, 659.25, 554.37, 0, 659.25, 0,
    ],
  },
  {
    // Cm -> Ab -> Fm -> G
    stepDur: 0.255,
    bass: [65.41, 103.83, 87.31, 98.0],
    stabs: [
      [130.81, 196.0, 261.63],
      [155.56, 207.65, 261.63],
      [174.61, 207.65, 261.63],
      [146.83, 196.0, 246.94],
    ],
    lead: [
      523.25, 0, 622.25, 783.99, 698.46, 0, 622.25, 523.25,
      622.25, 783.99, 830.61, 0, 783.99, 622.25, 523.25, 0,
      698.46, 0, 830.61, 1046.5, 932.33, 0, 830.61, 698.46,
      783.99, 739.99, 622.25, 587.33, 493.88, 0, 587.33, 0,
    ],
  },
  {
    // F#m -> D -> E -> C#m
    stepDur: 0.265,
    bass: [92.5, 73.42, 82.41, 69.3],
    stabs: [
      [185.0, 220.0, 277.18],
      [146.83, 220.0, 293.66],
      [164.81, 246.94, 329.63],
      [138.59, 207.65, 277.18],
    ],
    lead: [
      739.99, 0, 880.0, 739.99, 1108.73, 0, 987.77, 880.0,
      739.99, 880.0, 987.77, 0, 1174.66, 987.77, 880.0, 739.99,
      659.25, 0, 830.61, 987.77, 880.0, 0, 830.61, 659.25,
      830.61, 739.99, 659.25, 554.37, 0, 659.25, 739.99, 0,
    ],
  },
  {
    // Gm -> Eb -> F -> D
    stepDur: 0.245,
    bass: [98.0, 77.78, 87.31, 73.42],
    stabs: [
      [196.0, 233.08, 293.66],
      [155.56, 196.0, 233.08],
      [174.61, 220.0, 261.63],
      [146.83, 220.0, 293.66],
    ],
    lead: [
      783.99, 0, 932.33, 783.99, 1174.66, 0, 1046.5, 932.33,
      783.99, 932.33, 1046.5, 0, 1244.51, 1046.5, 932.33, 783.99,
      698.46, 0, 880.0, 1046.5, 932.33, 0, 880.0, 698.46,
      739.99, 880.0, 1174.66, 0, 1046.5, 880.0, 739.99, 0,
    ],
  },
  {
    // Am -> F -> G -> E
    stepDur: 0.24,
    bass: [110.0, 87.31, 98.0, 82.41],
    stabs: [
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
      [164.81, 207.65, 246.94],
    ],
    lead: [
      880.0, 0, 1046.5, 987.77, 880.0, 1318.51, 0, 1174.66,
      880.0, 1046.5, 1174.66, 0, 1396.91, 1174.66, 1046.5, 880.0,
      783.99, 0, 987.77, 1174.66, 1046.5, 0, 987.77, 783.99,
      830.61, 987.77, 1318.51, 0, 1174.66, 987.77, 830.61, 0,
    ],
  },
];

interface DubstepTrack {
  bpm: number;
  sub: number[];
  wobbleRates: number[];
  arp: number[];
  arpWave: OscillatorType;
  kickSteps: number[];
}

const DUBSTEP_TRACKS: DubstepTrack[] = [
  {
    // Track 1: Cyber Emerald (106 BPM, Em -> G -> C -> B)
    bpm: 106,
    sub: [41.2, 49.0, 65.41, 61.74],
    wobbleRates: [1, 2, 2, 1, 3, 2, 1, 2],
    arpWave: 'triangle',
    kickSteps: [0, 3],
    arp: [
      329.63, 493.88, 659.25, 0, 659.25, 493.88, 783.99, 0,
      392.0, 587.33, 783.99, 0, 783.99, 587.33, 987.77, 0,
      523.25, 659.25, 783.99, 0, 783.99, 659.25, 1046.5, 0,
      493.88, 739.99, 987.77, 0, 987.77, 739.99, 1174.66, 0,
    ],
  },
  {
    // Track 2: Amber Wobble (108 BPM, Dm -> F -> Bb -> A)
    bpm: 108,
    sub: [36.71, 43.65, 58.27, 55.0],
    wobbleRates: [2, 1, 2, 2, 2, 3, 2, 1],
    arpWave: 'square',
    kickSteps: [0, 3, 7],
    arp: [
      587.33, 0, 440.0, 523.25, 587.33, 0, 698.46, 659.25,
      698.46, 0, 523.25, 659.25, 698.46, 0, 880.0, 783.99,
      466.16, 587.33, 698.46, 0, 880.0, 698.46, 587.33, 0,
      440.0, 554.37, 659.25, 880.0, 0, 659.25, 554.37, 440.0,
    ],
  },
  {
    // Track 3: Neon Sakura (110 BPM, Am -> F -> Dm -> E)
    bpm: 110,
    sub: [55.0, 43.65, 36.71, 41.2],
    wobbleRates: [1, 2, 3, 1, 2, 2, 4, 2],
    arpWave: 'triangle',
    kickSteps: [0, 2, 6],
    arp: [
      440.0, 523.25, 659.25, 880.0, 0, 659.25, 523.25, 0,
      349.23, 440.0, 523.25, 698.46, 0, 523.25, 440.0, 0,
      587.33, 698.46, 880.0, 1046.5, 0, 880.0, 698.46, 587.33,
      659.25, 830.61, 987.77, 0, 830.61, 659.25, 523.25, 493.88,
    ],
  },
  {
    // Track 4: Frost Subzero (104 BPM, Cm -> Eb -> Ab -> G)
    bpm: 104,
    sub: [32.7, 38.89, 51.91, 49.0],
    wobbleRates: [1, 1, 2, 2, 2, 1, 3, 2],
    arpWave: 'square',
    kickSteps: [0, 3],
    arp: [
      523.25, 622.25, 783.99, 0, 932.33, 783.99, 622.25, 0,
      622.25, 783.99, 932.33, 0, 1046.5, 932.33, 783.99, 0,
      415.3, 523.25, 622.25, 830.61, 0, 622.25, 523.25, 0,
      392.0, 493.88, 587.33, 783.99, 0, 587.33, 493.88, 0,
    ],
  },
  {
    // Track 5: Caldera Bassline (112 BPM, F#m -> D -> Bm -> C#)
    bpm: 112,
    sub: [46.25, 36.71, 61.74, 34.65],
    wobbleRates: [2, 2, 1, 3, 2, 2, 3, 1],
    arpWave: 'sawtooth',
    kickSteps: [0, 3, 7],
    arp: [
      369.99, 0, 554.37, 739.99, 880.0, 739.99, 554.37, 0,
      587.33, 0, 739.99, 880.0, 1174.66, 880.0, 739.99, 0,
      493.88, 587.33, 739.99, 987.77, 0, 739.99, 587.33, 0,
      554.37, 659.25, 830.61, 0, 1108.73, 830.61, 659.25, 0,
    ],
  },
  {
    // Track 6: Prism Pulse (109 BPM, Gm -> Bb -> Eb -> D)
    bpm: 109,
    sub: [49.0, 58.27, 38.89, 36.71],
    wobbleRates: [1, 3, 2, 1, 2, 3, 2, 2],
    arpWave: 'triangle',
    kickSteps: [0, 2, 7],
    arp: [
      392.0, 587.33, 783.99, 932.33, 783.99, 587.33, 0, 466.16,
      466.16, 587.33, 698.46, 932.33, 698.46, 587.33, 0, 466.16,
      311.13, 466.16, 622.25, 783.99, 622.25, 466.16, 0, 392.0,
      293.66, 440.0, 587.33, 739.99, 587.33, 440.0, 0, 369.99,
    ],
  },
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
  private minigameGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;

  private clipCache = new Map<SoundClipId, AudioBuffer>();
  private muted = false;
  private masterVolume = 0.8;
  private musicVolume = 0.7;
  private sfxVolume = 1.0;
  private modeBaseMusicGain = 0.24;
  private musicMode: MusicMode = 'menu';
  private songVariant = 0;
  private musicStep = 0;
  private currentStepBar = 0;
  private nextNoteTime = 0;
  private schedulerTimer: number | null = null;
  private minigameEpochCtxTime: number | null = null;
  private minigamePauseStartedCtxTime: number | null = null;
  private songEpochCtxTime: number | null = null;
  private songPauseStartedCtxTime: number | null = null;

  constructor() {
    this.muted = this.loadMutedPreference();
  }

  public setSongVariant(variant: number): void {
    this.songVariant = Math.max(0, Math.floor(variant));
    this.musicStep = 0;
    this.currentStepBar = 0;
  }

  public getMinigameBeatSec(): number {
    const track =
      DUBSTEP_TRACKS[this.songVariant % DUBSTEP_TRACKS.length] ??
      DUBSTEP_TRACKS[0];
    const islandBoost = Math.min(
      10,
      Math.floor(this.songVariant / DUBSTEP_TRACKS.length) * 2.5,
    );
    return 60 / (track.bpm + islandBoost);
  }

  public getSongBeatSec(): number {
    if (this.musicMode === 'minigame') {
      return this.getMinigameBeatSec();
    }
    if (this.musicMode === 'boss') {
      const bossTrack = BOSS_TRACKS[this.songVariant % BOSS_TRACKS.length];
      return bossTrack.stepDur * 0.92 * 2;
    }
    const gameplayTrack =
      GAMEPLAY_TRACKS[this.songVariant % GAMEPLAY_TRACKS.length];
    return gameplayTrack.stepDur * 0.9 * 2;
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
        muted ? 0 : this.masterVolume,
        this.ctx.currentTime,
        0.02,
      );
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setVolumes(masterPct: number, musicPct: number, sfxPct: number): void {
    this.masterVolume = Math.max(0, Math.min(1, masterPct / 100));
    this.musicVolume = Math.max(0, Math.min(1, musicPct / 100));
    this.sfxVolume = Math.max(0, Math.min(1, sfxPct / 100));

    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : this.masterVolume,
        now,
        0.02,
      );
    }
    if (this.musicBusGain) {
      this.musicBusGain.gain.setTargetAtTime(
        this.modeBaseMusicGain * this.musicVolume,
        now,
        0.03,
      );
    }
    if (this.sfxGain) {
      this.sfxGain.gain.setTargetAtTime(this.sfxVolume, now, 0.02);
    }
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

  private getOutputLatencySec(ctx: AudioContext): number {
    const raw = (ctx as AudioContext & { outputLatency?: number }).outputLatency;
    return typeof raw === 'number' && Number.isFinite(raw)
      ? Math.max(0, Math.min(0.08, raw))
      : 0;
  }

  public resetSongClock(): void {
    const ctx = this.ensureContext();
    this.musicStep = 0;
    this.currentStepBar = 0;
    this.songPauseStartedCtxTime = null;
    if (ctx) {
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const startAt = ctx.currentTime + 0.03;
      this.nextNoteTime = startAt;
      this.songEpochCtxTime = startAt;
      this.scheduleMusicAhead();
    } else {
      this.songEpochCtxTime = null;
    }
  }

  public pauseSongClock(): void {
    if (this.ctx && this.songPauseStartedCtxTime === null) {
      this.songPauseStartedCtxTime = this.ctx.currentTime;
    }
  }

  public resumeSongClock(): void {
    if (
      this.ctx &&
      this.songEpochCtxTime !== null &&
      this.songPauseStartedCtxTime !== null
    ) {
      const pausedDur = Math.max(
        0,
        this.ctx.currentTime - this.songPauseStartedCtxTime,
      );
      this.songEpochCtxTime += pausedDur;
      this.songPauseStartedCtxTime = null;
      this.nextNoteTime = this.ctx.currentTime + 0.03;
      this.scheduleMusicAhead();
    }
  }

  public getSongElapsedTime(): number | null {
    if (
      !this.ctx ||
      this.ctx.state !== 'running' ||
      this.songEpochCtxTime === null
    ) {
      return null;
    }
    if (this.songPauseStartedCtxTime !== null) {
      return Math.max(
        0,
        this.songPauseStartedCtxTime - this.songEpochCtxTime,
      );
    }
    return (
      this.ctx.currentTime -
      this.songEpochCtxTime -
      this.getOutputLatencySec(this.ctx)
    );
  }

  public resetMinigameClock(): void {
    const ctx = this.ensureContext();
    this.musicStep = 0;
    this.currentStepBar = 0;
    this.minigamePauseStartedCtxTime = null;
    if (ctx) {
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const startAt = ctx.currentTime + 0.04;
      this.nextNoteTime = startAt;
      this.minigameEpochCtxTime = startAt;
      this.scheduleMusicAhead();
    } else {
      this.minigameEpochCtxTime = null;
    }
  }

  public pauseMinigameClock(): void {
    if (this.ctx && this.minigamePauseStartedCtxTime === null) {
      this.minigamePauseStartedCtxTime = this.ctx.currentTime;
    }
  }

  public resumeMinigameClock(): void {
    if (
      this.ctx &&
      this.minigameEpochCtxTime !== null &&
      this.minigamePauseStartedCtxTime !== null
    ) {
      const pausedDur = Math.max(
        0,
        this.ctx.currentTime - this.minigamePauseStartedCtxTime,
      );
      this.minigameEpochCtxTime += pausedDur;
      this.minigamePauseStartedCtxTime = null;
      this.nextNoteTime = this.ctx.currentTime + 0.04;
      this.scheduleMusicAhead();
    }
  }

  public getMinigameElapsedTime(): number | null {
    if (
      !this.ctx ||
      this.ctx.state !== 'running' ||
      this.minigameEpochCtxTime === null
    ) {
      return null;
    }
    if (this.minigamePauseStartedCtxTime !== null) {
      return Math.max(
        0,
        this.minigamePauseStartedCtxTime - this.minigameEpochCtxTime,
      );
    }
    return (
      this.ctx.currentTime -
      this.minigameEpochCtxTime -
      this.getOutputLatencySec(this.ctx)
    );
  }

  public setMusicMode(mode: MusicMode): void {
    this.musicMode = mode;
    const ctx = this.ctx;
    if (
      !ctx ||
      !this.menuGain ||
      !this.gameplayGain ||
      !this.bossGain ||
      !this.minigameGain ||
      !this.musicBusGain ||
      !this.musicFilter
    ) {
      return;
    }

    const now = ctx.currentTime;
    if (mode === 'menu') {
      this.modeBaseMusicGain = 0.24;
      this.menuGain.gain.setTargetAtTime(1.0, now, 0.35);
      this.gameplayGain.gain.setTargetAtTime(0.0, now, 0.25);
      this.bossGain.gain.setTargetAtTime(0.0, now, 0.25);
      this.minigameGain.gain.setTargetAtTime(0.0, now, 0.2);
      this.musicBusGain.gain.setTargetAtTime(
        this.modeBaseMusicGain * this.musicVolume,
        now,
        0.25,
      );
      this.musicFilter.frequency.setTargetAtTime(1450, now, 0.35);
    } else if (mode === 'gameplay') {
      this.modeBaseMusicGain = 0.23;
      this.menuGain.gain.setTargetAtTime(0.0, now, 0.28);
      this.gameplayGain.gain.setTargetAtTime(1.0, now, 0.35);
      this.bossGain.gain.setTargetAtTime(0.0, now, 0.25);
      this.minigameGain.gain.setTargetAtTime(0.0, now, 0.2);
      this.musicBusGain.gain.setTargetAtTime(
        this.modeBaseMusicGain * this.musicVolume,
        now,
        0.25,
      );
      this.musicFilter.frequency.setTargetAtTime(2100, now, 0.35);
    } else if (mode === 'boss') {
      this.modeBaseMusicGain = 0.3;
      this.menuGain.gain.setTargetAtTime(0.0, now, 0.2);
      this.gameplayGain.gain.setTargetAtTime(0.0, now, 0.2);
      this.bossGain.gain.setTargetAtTime(1.0, now, 0.22);
      this.minigameGain.gain.setTargetAtTime(0.0, now, 0.2);
      this.musicBusGain.gain.setTargetAtTime(
        this.modeBaseMusicGain * this.musicVolume,
        now,
        0.2,
      );
      this.musicFilter.frequency.setTargetAtTime(3400, now, 0.25);
    } else if (mode === 'minigame') {
      this.modeBaseMusicGain = 0.34;
      this.menuGain.gain.setTargetAtTime(0.0, now, 0.12);
      this.gameplayGain.gain.setTargetAtTime(0.0, now, 0.12);
      this.bossGain.gain.setTargetAtTime(0.0, now, 0.12);
      this.minigameGain.gain.setTargetAtTime(1.0, now, 0.08);
      this.musicBusGain.gain.setTargetAtTime(
        this.modeBaseMusicGain * this.musicVolume,
        now,
        0.12,
      );
      this.musicFilter.frequency.setTargetAtTime(5200, now, 0.12);
    } else if (mode === 'paused') {
      // Duck and warm-filter music while paused
      this.modeBaseMusicGain = 0.11;
      this.musicBusGain.gain.setTargetAtTime(
        this.modeBaseMusicGain * this.musicVolume,
        now,
        0.2,
      );
      this.musicFilter.frequency.setTargetAtTime(650, now, 0.2);
    } else {
      // Fade music gently out on game over
      this.modeBaseMusicGain = 0.0;
      this.menuGain.gain.setTargetAtTime(0.0, now, 0.35);
      this.gameplayGain.gain.setTargetAtTime(0.0, now, 0.35);
      this.bossGain.gain.setTargetAtTime(0.0, now, 0.35);
      this.minigameGain.gain.setTargetAtTime(0.0, now, 0.25);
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
      masterGain.gain.value = this.muted ? 0 : this.masterVolume;

      const sfxGain = ctx.createGain();
      sfxGain.gain.value = this.sfxVolume;

      const musicFilter = ctx.createBiquadFilter();
      musicFilter.type = 'lowpass';
      musicFilter.frequency.value = 1500;
      musicFilter.Q.value = 0.6;

      const musicBusGain = ctx.createGain();
      musicBusGain.gain.value = this.modeBaseMusicGain * this.musicVolume;

      const menuGain = ctx.createGain();
      menuGain.gain.value = this.musicMode === 'menu' ? 1.0 : 0.0;

      const gameplayGain = ctx.createGain();
      gameplayGain.gain.value = this.musicMode === 'gameplay' ? 1.0 : 0.0;

      const bossGain = ctx.createGain();
      bossGain.gain.value = this.musicMode === 'boss' ? 1.0 : 0.0;

      const minigameGain = ctx.createGain();
      minigameGain.gain.value = this.musicMode === 'minigame' ? 1.0 : 0.0;

      menuGain.connect(musicFilter);
      gameplayGain.connect(musicFilter);
      bossGain.connect(musicFilter);
      minigameGain.connect(musicFilter);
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
      this.minigameGain = minigameGain;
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
    }, 65);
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
      const gameplayTrack =
        GAMEPLAY_TRACKS[this.songVariant % GAMEPLAY_TRACKS.length];
      const bossTrack = BOSS_TRACKS[this.songVariant % BOSS_TRACKS.length];
      const stepDur =
        this.musicMode === 'menu'
          ? 0.38
          : this.musicMode === 'boss'
            ? bossTrack.stepDur * 0.92
            : this.musicMode === 'minigame'
              ? this.getMinigameBeatSec() / 2
              : gameplayTrack.stepDur * 0.9;
      this.scheduleStep(this.musicStep, this.nextNoteTime, stepDur);
      this.nextNoteTime += stepDur;
      this.musicStep = (this.musicStep + 1) % 32;
    }
  }

  private scheduleStep(step: number, time: number, stepDur: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    this.currentStepBar = Math.floor(step / 8) % 4;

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

    // 2. Gameplay Chill Lo-Fi Groove (Distinct key, chords, melody & groove per level)
    if (this.gameplayGain && this.musicMode === 'gameplay') {
      const track = GAMEPLAY_TRACKS[this.songVariant % GAMEPLAY_TRACKS.length];
      const melodyBank =
        GAMEPLAY_TRACKS[
          (this.songVariant + Math.floor(this.songVariant / GAMEPLAY_TRACKS.length)) %
            GAMEPLAY_TRACKS.length
        ];
      const semitones =
        SEMITONE_SHIFTS[
          Math.floor(this.songVariant / GAMEPLAY_TRACKS.length) %
            SEMITONE_SHIFTS.length
        ];
      const bar = Math.floor(step / 8) % track.chords.length;
      const stepInBar = step % 8;
      const chord = track.chords[bar];

      // Gentle warm chord swell on beat 1 & off-beat push on step 5
      if (stepInBar === 0 || stepInBar === 5) {
        const dur = stepInBar === 0 ? stepDur * 4.2 : stepDur * 2.6;
        const amp = stepInBar === 0 ? 0.14 : 0.08;
        for (let i = 0; i < chord.length; i++) {
          this.triggerMusicVoice(
            this.gameplayGain,
            'triangle',
            transposeFreq(chord[i], semitones),
            time,
            dur,
            amp,
            0.05,
          );
        }
      }

      // Warm sub-bass pulse on beats 0, 3, 6
      if (stepInBar === 0 || stepInBar === 3 || stepInBar === 6) {
        const bassFreq = transposeFreq(track.bass[bar], semitones);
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

      // Soft chill melody notes (rotated per level for unique phrasing)
      const leadOffset = (this.songVariant * 4) % melodyBank.lead.length;
      const leadFreq = transposeFreq(
        melodyBank.lead[(step + leadOffset) % melodyBank.lead.length],
        semitones,
      );
      if (leadFreq > 0) {
        this.triggerMusicVoice(
          this.gameplayGain,
          track.leadWave,
          leadFreq,
          time,
          stepDur * 1.5,
          0.12,
          0.02,
        );
      }

      // Subtle soft lo-fi kick
      if (track.kickSteps.includes(stepInBar)) {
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

    // 3. Boss Battle Theme (Distinct heroic minor theme per island boss)
    if (this.bossGain && this.musicMode === 'boss') {
      const track = BOSS_TRACKS[this.songVariant % BOSS_TRACKS.length];
      const semitones =
        SEMITONE_SHIFTS[
          Math.floor(this.songVariant / BOSS_TRACKS.length) %
            SEMITONE_SHIFTS.length
        ];
      const bar = Math.floor(step / 8) % track.stabs.length;
      const stepInBar = step % 8;
      const chord = track.stabs[bar];

      // Driving 8th-note bass ostinato
      const bassFreq = transposeFreq(
        track.bass[bar] * (stepInBar % 2 === 1 ? 2 : 1),
        semitones,
      );
      this.triggerMusicVoice(
        this.bossGain,
        'sawtooth',
        bassFreq,
        time,
        stepDur * 0.82,
        0.16,
        0.006,
      );

      // Dramatic chord stabs on beats 0, 3, 6
      if (stepInBar === 0 || stepInBar === 3 || stepInBar === 6) {
        for (let i = 0; i < chord.length; i++) {
          this.triggerMusicVoice(
            this.bossGain,
            'sawtooth',
            transposeFreq(chord[i], semitones),
            time,
            stepDur * 1.6,
            0.085,
            0.01,
          );
        }
      }

      // Boss melody lead
      const leadFreq = transposeFreq(
        track.lead[step % track.lead.length],
        semitones,
      );
      if (leadFreq > 0) {
        this.triggerMusicVoice(
          this.bossGain,
          'triangle',
          leadFreq,
          time,
          stepDur * 1.15,
          0.15,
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
        g.gain.linearRampToValueAtTime(0.3, time + 0.006);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
        osc.connect(g);
        g.connect(this.bossGain);
        osc.start(time);
        osc.stop(time + 0.13);
      }
    }

    // 4. Neon Dubstep Rhythm Track (88-96 BPM Half-Time Drums + Wobble Bass + Neon Synth Arp, unique per minigame node)
    if (this.minigameGain && this.musicMode === 'minigame') {
      const track = DUBSTEP_TRACKS[this.songVariant % DUBSTEP_TRACKS.length];
      const semitones =
        SEMITONE_SHIFTS[
          Math.floor(this.songVariant / DUBSTEP_TRACKS.length) %
            SEMITONE_SHIFTS.length
        ];
      const beatSec = this.getMinigameBeatSec();
      const bar = Math.floor(step / 8) % track.sub.length;
      const stepInBar = step % 8;
      const subFreq = transposeFreq(track.sub[bar], semitones);

      // Deep Sub-Bass Sine Drop on beat 0 & beat 3
      if (stepInBar === 0 || stepInBar === 6) {
        const dur = stepInBar === 0 ? stepDur * 3.8 : stepDur * 1.9;
        this.triggerMusicVoice(
          this.minigameGain,
          'sine',
          subFreq,
          time,
          dur,
          0.34,
          0.008,
        );
      }

      // Signature LFO Wobble Bass (sawtooth -> resonant lowpass modulated by LFO)
      if (stepInBar !== 4) {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        const g = ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(subFreq * 2, time);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(720, time);
        filter.Q.setValueAtTime(5.2, time);

        const wobCycles =
          track.wobbleRates[stepInBar % track.wobbleRates.length];
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(wobCycles / beatSec, time);
        lfoGain.gain.setValueAtTime(580, time);

        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);

        const dur = stepDur * 0.94;
        g.gain.setValueAtTime(0.001, time);
        g.gain.linearRampToValueAtTime(0.23, time + 0.012);
        g.gain.exponentialRampToValueAtTime(0.001, time + dur);

        osc.connect(filter);
        filter.connect(g);
        g.connect(this.minigameGain);

        lfo.start(time);
        osc.start(time);
        lfo.stop(time + dur + 0.02);
        osc.stop(time + dur + 0.02);
      }

      // Bright Neon Synth Lead Arp (unique melody per minigame track)
      const arpFreq = transposeFreq(
        track.arp[step % track.arp.length],
        semitones,
      );
      if (arpFreq > 0) {
        this.triggerMusicVoice(
          this.minigameGain,
          step % 2 === 0 ? track.arpWave : 'triangle',
          arpFreq,
          time,
          stepDur * 0.85,
          0.11,
          0.006,
        );
      }

      // Half-Time Dubstep Kick
      if (track.kickSteps.includes(stepInBar)) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(145, time);
        osc.frequency.exponentialRampToValueAtTime(38, time + 0.14);
        g.gain.setValueAtTime(0.001, time);
        g.gain.linearRampToValueAtTime(0.42, time + 0.005);
        g.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
        osc.connect(g);
        g.connect(this.minigameGain);
        osc.start(time);
        osc.stop(time + 0.17);
      }

      // Heavy Dubstep Snare / Clap on Beat 2 (stepInBar === 4)
      if (stepInBar === 4) {
        const snareOsc = ctx.createOscillator();
        const snareGain = ctx.createGain();
        snareOsc.type = 'triangle';
        snareOsc.frequency.setValueAtTime(210, time);
        snareOsc.frequency.exponentialRampToValueAtTime(95, time + 0.1);
        snareGain.gain.setValueAtTime(0.32, time);
        snareGain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);
        snareOsc.connect(snareGain);
        snareGain.connect(this.minigameGain);
        snareOsc.start(time);
        snareOsc.stop(time + 0.14);

        const noiseLen = Math.floor(ctx.sampleRate * 0.16);
        const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
        const ch = noiseBuf.getChannelData(0);
        for (let i = 0; i < noiseLen; i++) {
          ch[i] = (Math.random() * 2 - 1) * Math.exp((-i / noiseLen) * 4.5);
        }
        const noiseSrc = ctx.createBufferSource();
        noiseSrc.buffer = noiseBuf;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(1100, time);
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.28, time);
        noiseSrc.connect(hp);
        hp.connect(ng);
        ng.connect(this.minigameGain);
        noiseSrc.start(time);
      }

      // Crisp Off-Beat Hi-Hat
      if (stepInBar % 2 === 1) {
        const hatLen = Math.floor(ctx.sampleRate * 0.045);
        const hatBuf = ctx.createBuffer(1, hatLen, ctx.sampleRate);
        const ch = hatBuf.getChannelData(0);
        for (let i = 0; i < hatLen; i++) {
          ch[i] = (Math.random() * 2 - 1) * Math.exp((-i / hatLen) * 6.0);
        }
        const hatSrc = ctx.createBufferSource();
        hatSrc.buffer = hatBuf;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(5500, time);
        const hg = ctx.createGain();
        hg.gain.setValueAtTime(0.11, time);
        hatSrc.connect(hp);
        hp.connect(hg);
        hg.connect(this.minigameGain);
        hatSrc.start(time);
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
      'boss_roar',
      'boss_stun',
      'counter_launch',
      'boss_hit',
      'powerup',
      'shield_block',
      'boss_crumble',
      'gate_open',
      'mission_claim',
      'jump',
      'shockwave_slam',
      'ice_freeze',
      'ice_thaw',
      'fireball',
      'shark_launch',
      'lightning',
      'hydra_split',
      'tail_whip',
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

      case 'boss_roar': {
        return makeBuffer(1.45, (t) => {
          const attack = 1 - Math.exp(-t * 18);
          const release = t < 0.72 ? 1 : Math.exp(-(t - 0.72) * 3.4);
          const env = attack * release;
          const pitch = 132 - Math.min(1, t / 1.1) * 62 + Math.sin(t * 28) * 6;
          const flutter = 0.72 + 0.28 * Math.sin(2 * Math.PI * 34 * t);
          const voice =
            Math.sin(2 * Math.PI * pitch * t) * 0.55 +
            Math.sin(2 * Math.PI * pitch * 2.02 * t) * 0.36 +
            Math.sin(2 * Math.PI * pitch * 3.15 * t) * 0.22;
          const snarl =
            Math.sin(2 * Math.PI * (290 - t * 125) * t) * 0.25 +
            (Math.random() * 2 - 1) * 0.42;
          return Math.tanh((voice * flutter + snarl) * 1.65) * env * 0.72;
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

      case 'jump': {
        return makeBuffer(0.22, (t) => {
          const env = (1 - Math.exp(-t * 140)) * Math.exp(-t * 14);
          const f = 175 + t * 1150;
          return (Math.sin(2 * Math.PI * f * t) * 0.65 + Math.sin(2 * Math.PI * f * 0.5 * t) * 0.35) * env * 0.62;
        });
      }

      case 'shockwave_slam': {
        return makeBuffer(0.62, (t) => {
          const env = Math.exp(-t * 5.8);
          const sub = Math.sin(2 * Math.PI * (96 * Math.exp(-t * 7.5) + 32) * t) * 0.72;
          const rubble = (Math.random() * 2 - 1) * Math.exp(-t * 10) * 0.45;
          return (sub + rubble) * env;
        });
      }

      case 'ice_freeze': {
        return makeBuffer(0.48, (t) => {
          const env = (1 - Math.exp(-t * 210)) * Math.exp(-t * 7.5);
          const chime1 = Math.sin(2 * Math.PI * 1380 * t) * 0.4;
          const chime2 = Math.sin(2 * Math.PI * 2070 * t) * 0.3;
          const crackle = (Math.random() * 2 - 1) * Math.exp(-t * 18) * 0.35;
          return (chime1 + chime2 + crackle) * env;
        });
      }

      case 'ice_thaw': {
        return makeBuffer(0.32, (t) => {
          const env = (1 - Math.exp(-t * 180)) * Math.exp(-t * 11);
          const f1 = Math.sin(2 * Math.PI * (720 + t * 900) * t) * 0.5;
          const shatter = (Math.random() * 2 - 1) * Math.exp(-t * 22) * 0.38;
          return (f1 + shatter) * env;
        });
      }

      case 'fireball': {
        return makeBuffer(0.38, (t) => {
          const env = (1 - Math.exp(-t * 90)) * Math.exp(-t * 8.2);
          const roar = (Math.random() * 2 - 1) * 0.52;
          const low = Math.sin(2 * Math.PI * (140 - t * 140) * t) * 0.55;
          return (roar + low) * env;
        });
      }

      case 'shark_launch': {
        return makeBuffer(0.36, (t) => {
          const env = (1 - Math.exp(-t * 110)) * Math.exp(-t * 8.5);
          const bubble = Math.sin(2 * Math.PI * (240 + Math.sin(t * 48) * 70 + t * 280) * t) * 0.45;
          const rush = (Math.random() * 2 - 1) * Math.exp(-t * 11) * 0.35;
          return (bubble + rush) * env;
        });
      }

      case 'lightning': {
        return makeBuffer(0.36, (t) => {
          const env = Math.exp(-t * 13.5);
          const snap = (Math.random() * 2 - 1) * 0.62;
          const zap = Math.sin(2 * Math.PI * (920 * Math.exp(-t * 11) + 120) * t) * 0.48;
          return (snap + zap) * env;
        });
      }

      case 'hydra_split': {
        return makeBuffer(0.42, (t) => {
          const notes = [783.99, 1046.5, 1318.51];
          let sum = 0;
          for (let n = 0; n < notes.length; n++) {
            const start = n * 0.036;
            if (t >= start) {
              const lt = t - start;
              const env = (1 - Math.exp(-lt * 220)) * Math.exp(-lt * 10);
              sum += Math.sin(2 * Math.PI * notes[n] * lt) * env * 0.34;
            }
          }
          const crystal = (Math.random() * 2 - 1) * Math.exp(-t * 28) * 0.28;
          return sum + crystal;
        });
      }

      case 'tail_whip': {
        return makeBuffer(0.34, (t) => {
          const env = Math.sin(Math.min(1, t / 0.1) * (Math.PI / 2)) * Math.exp(-t * 9.5);
          const sweep = Math.sin(2 * Math.PI * (340 - t * 480) * t) * 0.46;
          const air = (Math.random() * 2 - 1) * 0.42;
          return (sweep + air) * env;
        });
      }

      case 'boss_enrage': {
        return makeBuffer(0.95, (t) => {
          const env = Math.sin(Math.min(1, t / 0.08) * (Math.PI / 2)) * Math.exp(-t * 2.4);
          const sub = Math.sin(2 * Math.PI * (65 + t * 180) * t) * 0.55;
          const brass =
            (Math.sin(2 * Math.PI * 220 * t) +
              Math.sin(2 * Math.PI * 330 * t) * 0.65 +
              Math.sin(2 * Math.PI * 440 * t) * 0.45) *
            0.28;
          const crackle = (Math.random() * 2 - 1) * Math.exp(-t * 4.5) * 0.28;
          return Math.tanh((sub + brass + crackle) * 1.4) * env;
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
    let ratio: number;
    if (this.musicMode === 'boss') {
      const track = BOSS_TRACKS[this.songVariant % BOSS_TRACKS.length];
      const semitones =
        SEMITONE_SHIFTS[
          Math.floor(this.songVariant / BOSS_TRACKS.length) %
            SEMITONE_SHIFTS.length
        ];
      const chord = track.stabs[this.currentStepBar % track.stabs.length];
      const noteFreq = transposeFreq(
        chord[Math.max(0, streak - 1) % chord.length],
        semitones,
      );
      ratio = (noteFreq * 2) / 392.0;
    } else if (this.musicMode === 'gameplay') {
      const track = GAMEPLAY_TRACKS[this.songVariant % GAMEPLAY_TRACKS.length];
      const semitones =
        SEMITONE_SHIFTS[
          Math.floor(this.songVariant / GAMEPLAY_TRACKS.length) %
            SEMITONE_SHIFTS.length
        ];
      const chord = track.chords[this.currentStepBar % track.chords.length];
      const noteFreq = transposeFreq(
        chord[Math.max(0, streak - 1) % chord.length],
        semitones,
      );
      ratio = noteFreq / 392.0;
    } else {
      ratio =
        PENTATONIC_RATIOS[
          Math.min(Math.max(0, streak - 1), PENTATONIC_RATIOS.length - 1)
        ];
    }

    while (ratio < 0.78) ratio *= 2;
    while (ratio > 1.78) ratio /= 2;

    // Subtle micro-quantize onto the song's 8th-note subdivision (capped at 40ms so feel stays crisp)
    let syncDelay = 0;
    const elapsed = this.getSongElapsedTime();
    if (elapsed !== null && elapsed >= 0) {
      const stepSec = this.getSongBeatSec() / 2;
      if (stepSec > 0) {
        const rem = elapsed % stepSec;
        const toNext = stepSec - rem;
        if (toNext > 0 && toNext <= 0.04) {
          syncDelay = toNext;
        }
      }
    }

    this.playClip('match', {
      playbackRate: ratio,
      volume: 0.78,
      pan: side === 'left' ? -0.2 : side === 'right' ? 0.2 : 0,
      delay: syncDelay,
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

  public playBossRoar(): void {
    this.playClip('boss_roar', { volume: 0.96 });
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

  public playJump(): void {
    this.playClip('jump', { volume: 0.8 });
  }

  public playSlam(): void {
    this.playClip('shockwave_slam', { volume: 0.92 });
  }

  public playFreeze(): void {
    this.playClip('ice_freeze', { volume: 0.88 });
  }

  public playThaw(): void {
    this.playClip('ice_thaw', { volume: 0.85 });
  }

  public playFireball(): void {
    this.playClip('fireball', { volume: 0.84 });
  }

  public playShark(): void {
    this.playClip('shark_launch', { volume: 0.82 });
  }

  public playLightning(): void {
    this.playClip('lightning', { volume: 0.86 });
  }

  public playHydraSplit(): void {
    this.playClip('hydra_split', { volume: 0.88 });
  }

  public playTailWhip(): void {
    this.playClip('tail_whip', { volume: 0.86 });
  }

  public playBossEnrage(): void {
    this.playClip('boss_enrage', { volume: 0.96 });
  }

  public playShatter(): void {
    this.playClip('boss_hit', { playbackRate: 1.4, volume: 0.92 });
  }

  public playError(): void {
    this.playClip('hit', { playbackRate: 0.6, volume: 0.75 });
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
      this.minigameGain = null;
      this.musicFilter = null;
    }
  }
}
