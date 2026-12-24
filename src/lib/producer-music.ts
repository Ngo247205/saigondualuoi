// Pure browser-side Music Theory, Chordify-style Audio Analyzer,
// Standard MIDI File (.mid) generator for FL Studio Piano Roll,
// and Mid-Side + Sub-bass Vocal/Beat DSP splitter with 16-bit WAV export.

export const NOTE_NAMES = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
] as const;

export interface PitchAuroraTheme {
  name: string;
  primary: string;
  secondary: string;
  nebula: string;
}

/**
 * Dreamy Celestial Ocean / Aurora synesthesia palette per musical pitch class —
 * completely distinct from the social feed's purple UI.
 */
export const PITCH_AURORA_THEMES: readonly PitchAuroraTheme[] = [
  { name: "Cực Quang Lam Ngọc", primary: "#2dd4bf", secondary: "#38bdf8", nebula: "#0ea5e9" }, // C
  { name: "Sương Băng Bắc Cực", primary: "#67e8f9", secondary: "#818cf8", nebula: "#06b6d4" }, // C#
  { name: "Lục Bảo Bay Bổng", primary: "#34d399", secondary: "#2dd4bf", nebula: "#10b981" }, // D
  { name: "Hồ Thủy Tinh", primary: "#22d3ee", secondary: "#a7f3d0", nebula: "#0891b2" }, // D#
  { name: "Ánh Trăng Vàng Nhạt", primary: "#fde047", secondary: "#34d399", nebula: "#14b8a6" }, // E
  { name: "San Hô Hoàng Hôn", primary: "#fb7185", secondary: "#38bdf8", nebula: "#f472b6" }, // F
  { name: "Hải Lưu Neon", primary: "#38bdf8", secondary: "#2dd4bf", nebula: "#0284c7" }, // F#
  { name: "Bầu Trời Thiên Thanh", primary: "#60a5fa", secondary: "#22d3ee", nebula: "#3b82f6" }, // G
  { name: "Ngọc Trai Hồng Lam", primary: "#f472b6", secondary: "#67e8f9", nebula: "#ec4899" }, // G#
  { name: "Tinh Vân Xanh Ngọc", primary: "#5eead4", secondary: "#60a5fa", nebula: "#0d9488" }, // A
  { name: "Bình Minh Đại Dương", primary: "#fbbf24", secondary: "#2dd4bf", nebula: "#06b6d4" }, // A#
  { name: "Cực Quang Hồng Ngọc", primary: "#f9a8d4", secondary: "#38bdf8", nebula: "#34d399" }, // B
] as const;

export function getPitchAurora(rootPc: number): PitchAuroraTheme {
  return PITCH_AURORA_THEMES[((rootPc % 12) + 12) % 12];
}

export type NoteName = (typeof NOTE_NAMES)[number];

export type ChordQuality =
  | "maj"
  | "min"
  | "maj7"
  | "min7"
  | "7"
  | "sus2"
  | "sus4"
  | "dim"
  | "add9";

export type RhythmPattern = "block" | "pulse" | "arp" | "ballad";

export interface ChordBar {
  id: string;
  root: number; // 0..11 (C..B)
  quality: ChordQuality;
  octave: number; // MIDI octave (default 4 -> middle C = 60, shown as C5 in FL Studio)
  inversion: 0 | 1 | 2;
  beats: number; // default 4 beats per bar
  confidence?: number;
}

export interface ChordPreset {
  id: string;
  name: string;
  genre: string;
  bpm: number;
  keyLabel: string;
  pattern: RhythmPattern;
  bars: Omit<ChordBar, "id">[];
}

export const CHORD_INTERVALS: Record<ChordQuality, number[]> = {
  maj: [0, 4, 7],
  min: [0, 3, 7],
  maj7: [0, 4, 7, 11],
  min7: [0, 3, 7, 10],
  "7": [0, 4, 7, 10],
  sus2: [0, 2, 7],
  sus4: [0, 5, 7],
  dim: [0, 3, 6],
  add9: [0, 4, 7, 14],
};

export const QUALITY_LABELS: Record<ChordQuality, string> = {
  maj: "",
  min: "m",
  maj7: "maj7",
  min7: "m7",
  "7": "7",
  sus2: "sus2",
  sus4: "sus4",
  dim: "dim",
  add9: "add9",
};

export const CHORD_PRESETS: ChordPreset[] = [
  {
    id: "vpop-ballad",
    name: "V-Pop Ballad Cảm Xúc",
    genre: "Ballad / Pop",
    bpm: 84,
    keyLabel: "C Major",
    pattern: "ballad",
    bars: [
      { root: 0, quality: "maj", octave: 4, inversion: 0, beats: 4 },
      { root: 7, quality: "maj", octave: 3, inversion: 1, beats: 4 },
      { root: 9, quality: "min7", octave: 3, inversion: 0, beats: 4 },
      { root: 4, quality: "min7", octave: 4, inversion: 0, beats: 4 },
      { root: 5, quality: "maj7", octave: 3, inversion: 0, beats: 4 },
      { root: 0, quality: "add9", octave: 4, inversion: 0, beats: 4 },
      { root: 2, quality: "min7", octave: 4, inversion: 0, beats: 4 },
      { root: 7, quality: "7", octave: 3, inversion: 0, beats: 4 },
    ],
  },
  {
    id: "lofi-chill",
    name: "Lo-Fi Chillhop Mưa Đêm",
    genre: "Lo-Fi / Jazzhop",
    bpm: 78,
    keyLabel: "A Minor",
    pattern: "block",
    bars: [
      { root: 9, quality: "min7", octave: 3, inversion: 0, beats: 4 },
      { root: 2, quality: "min7", octave: 4, inversion: 0, beats: 4 },
      { root: 7, quality: "7", octave: 3, inversion: 0, beats: 4 },
      { root: 0, quality: "maj7", octave: 4, inversion: 0, beats: 4 },
      { root: 5, quality: "maj7", octave: 3, inversion: 0, beats: 4 },
      { root: 2, quality: "min7", octave: 4, inversion: 1, beats: 4 },
      { root: 4, quality: "7", octave: 3, inversion: 0, beats: 4 },
      { root: 9, quality: "min7", octave: 3, inversion: 0, beats: 4 },
    ],
  },
  {
    id: "vinahouse-edm",
    name: "Vinahouse / EDM Drop",
    genre: "EDM / Dance",
    bpm: 138,
    keyLabel: "A Minor",
    pattern: "pulse",
    bars: [
      { root: 9, quality: "min", octave: 4, inversion: 0, beats: 4 },
      { root: 5, quality: "maj", octave: 4, inversion: 0, beats: 4 },
      { root: 0, quality: "maj", octave: 4, inversion: 0, beats: 4 },
      { root: 7, quality: "maj", octave: 3, inversion: 0, beats: 4 },
      { root: 9, quality: "min", octave: 4, inversion: 0, beats: 4 },
      { root: 5, quality: "maj", octave: 4, inversion: 0, beats: 4 },
      { root: 2, quality: "min", octave: 4, inversion: 0, beats: 4 },
      { root: 4, quality: "maj", octave: 4, inversion: 0, beats: 4 },
    ],
  },
  {
    id: "future-bass",
    name: "Future Bass / Melodic",
    genre: "Future Bass",
    bpm: 150,
    keyLabel: "F Major",
    pattern: "pulse",
    bars: [
      { root: 5, quality: "maj7", octave: 3, inversion: 0, beats: 4 },
      { root: 7, quality: "add9", octave: 3, inversion: 0, beats: 4 },
      { root: 4, quality: "min7", octave: 4, inversion: 0, beats: 4 },
      { root: 9, quality: "min7", octave: 3, inversion: 0, beats: 4 },
      { root: 2, quality: "min7", octave: 4, inversion: 0, beats: 4 },
      { root: 7, quality: "7", octave: 3, inversion: 0, beats: 4 },
      { root: 0, quality: "maj7", octave: 4, inversion: 0, beats: 4 },
      { root: 0, quality: "7", octave: 4, inversion: 0, beats: 4 },
    ],
  },
  {
    id: "rnb-neosoul",
    name: "R&B Neo-Soul Mượt Mà",
    genre: "R&B / Soul",
    bpm: 92,
    keyLabel: "D Minor",
    pattern: "arp",
    bars: [
      { root: 2, quality: "min7", octave: 4, inversion: 0, beats: 4 },
      { root: 7, quality: "min7", octave: 3, inversion: 0, beats: 4 },
      { root: 0, quality: "7", octave: 4, inversion: 0, beats: 4 },
      { root: 5, quality: "maj7", octave: 3, inversion: 0, beats: 4 },
      { root: 10, quality: "maj7", octave: 3, inversion: 0, beats: 4 },
      { root: 4, quality: "min7", octave: 4, inversion: 0, beats: 4 },
      { root: 9, quality: "7", octave: 3, inversion: 0, beats: 4 },
      { root: 2, quality: "min7", octave: 4, inversion: 0, beats: 4 },
    ],
  },
  {
    id: "dark-trap",
    name: "Dark Trap / Drill 808",
    genre: "Trap / Hip-Hop",
    bpm: 140,
    keyLabel: "F# Minor",
    pattern: "arp",
    bars: [
      { root: 6, quality: "min", octave: 3, inversion: 0, beats: 4 },
      { root: 6, quality: "min", octave: 3, inversion: 1, beats: 4 },
      { root: 2, quality: "maj", octave: 4, inversion: 0, beats: 4 },
      { root: 1, quality: "7", octave: 4, inversion: 0, beats: 4 },
      { root: 6, quality: "min", octave: 3, inversion: 0, beats: 4 },
      { root: 4, quality: "maj", octave: 3, inversion: 0, beats: 4 },
      { root: 2, quality: "maj", octave: 4, inversion: 0, beats: 4 },
      { root: 1, quality: "maj", octave: 4, inversion: 0, beats: 4 },
    ],
  },
];

export function formatChordName(root: number, quality: ChordQuality): string {
  const safeRoot = ((root % 12) + 12) % 12;
  return `${NOTE_NAMES[safeRoot]}${QUALITY_LABELS[quality]}`;
}

export function getChordMidiNotes(bar: Pick<ChordBar, "root" | "quality" | "octave" | "inversion">): number[] {
  const base = (bar.octave + 1) * 12 + (((bar.root % 12) + 12) % 12);
  const notes = CHORD_INTERVALS[bar.quality].map((interval) => base + interval);
  for (let i = 0; i < bar.inversion; i += 1) {
    if (notes.length > 0) {
      const shifted = notes.shift()! + 12;
      notes.push(shifted);
    }
  }
  return notes.map((n) => Math.max(24, Math.min(108, n)));
}

/**
 * Formats MIDI note number in FL Studio octave convention (MIDI 60 = C5 in FL Studio)
 * or standard scientific pitch (MIDI 60 = C4).
 */
export function formatMidiNoteName(midi: number, flConvention = true): string {
  const pc = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - (flConvention ? 0 : 1);
  return `${NOTE_NAMES[pc]}${octave}`;
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// ============================================================================
// Real Audio BPM & Chromagram Chord Analyzer (Chordify-style local DSP)
// ============================================================================
export interface AnalyzedAudioResult {
  bpm: number;
  keyLabel: string;
  durationSec: number;
  bars: ChordBar[];
}

function goertzelPower(samples: Float32Array, sampleRate: number, freq: number): number {
  const n = samples.length;
  const k = Math.round((n * freq) / sampleRate);
  const omega = (2 * Math.PI * k) / n;
  const coeff = 2 * Math.cos(omega);
  let s0 = 0;
  let s1 = 0;
  let s2 = 0;
  for (let i = 0; i < n; i += 1) {
    // Hann window reduces spectral leakage
    const w = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (n - 1)));
    s0 = samples[i] * w + coeff * s1 - s2;
    s2 = s1;
    s1 = s0;
  }
  return Math.max(0, s1 * s1 + s2 * s2 - coeff * s1 * s2);
}

function estimateBpm(mono: Float32Array, sampleRate: number): number {
  const hop = Math.max(256, Math.floor(sampleRate / 100)); // ~10ms frames
  const frameCount = Math.min(Math.floor(mono.length / hop), 6000); // up to 60s
  if (frameCount < 200) return 120;

  const env = new Float32Array(frameCount);
  let prevEnergy = 0;
  for (let f = 0; f < frameCount; f += 1) {
    let sum = 0;
    const start = f * hop;
    for (let i = 0; i < hop; i += 1) {
      const v = mono[start + i] ?? 0;
      sum += v * v;
    }
    const rms = Math.sqrt(sum / hop);
    env[f] = Math.max(0, rms - prevEnergy);
    prevEnergy = rms;
  }

  const fps = sampleRate / hop;
  const minLag = Math.floor((60 / 172) * fps);
  const maxLag = Math.ceil((60 / 72) * fps);
  let bestLag = Math.round((60 / 120) * fps);
  let bestScore = -1;

  for (let lag = minLag; lag <= maxLag; lag += 1) {
    let corr = 0;
    const limit = frameCount - lag;
    for (let i = 0; i < limit; i += 1) {
      corr += env[i] * env[i + lag];
    }
    if (corr > bestScore) {
      bestScore = corr;
      bestLag = lag;
    }
  }

  let bpm = (60 * fps) / bestLag;
  while (bpm < 72) bpm *= 2;
  while (bpm > 172) bpm /= 2;
  return Math.round(bpm);
}

export function analyzeAudioBuffer(buffer: AudioBuffer): AnalyzedAudioResult {
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const mono = new Float32Array(length);
  const left = buffer.getChannelData(0);
  const right = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : left;
  for (let i = 0; i < length; i += 1) {
    mono[i] = 0.5 * (left[i] + right[i]);
  }

  const bpm = estimateBpm(mono, sampleRate);
  const secPerBar = (60 / bpm) * 4;
  const maxBars = Math.min(32, Math.max(4, Math.floor(buffer.duration / secPerBar)));
  const bars: ChordBar[] = [];

  // Candidate chord templates (Major, Minor, Major7, Minor7)
  const candidates: { root: number; quality: ChordQuality; vec: number[] }[] = [];
  for (let r = 0; r < 12; r += 1) {
    for (const q of ["maj", "min", "maj7", "min7"] as const) {
      const vec = new Array<number>(12).fill(0);
      for (const interval of CHORD_INTERVALS[q]) {
        vec[(r + interval) % 12] = interval === 0 ? 1.25 : 1.0;
      }
      const norm = Math.hypot(...vec);
      candidates.push({ root: r, quality: q, vec: vec.map((v) => v / norm) });
    }
  }

  const rootVotes = new Array<number>(12).fill(0);
  const windowSize = Math.min(8192, Math.floor(sampleRate * 0.35));

  for (let barIdx = 0; barIdx < maxBars; barIdx += 1) {
    const startSample = Math.floor(barIdx * secPerBar * sampleRate);
    const barSamples = Math.floor(secPerBar * sampleRate);
    // Sample mid-bar slice for clean steady harmonic content
    const sliceStart = Math.min(
      Math.max(0, startSample + Math.floor(barSamples * 0.2)),
      Math.max(0, length - windowSize),
    );
    const slice = mono.subarray(sliceStart, Math.min(length, sliceStart + windowSize));

    const chroma = new Array<number>(12).fill(0);
    if (slice.length >= 1024) {
      for (let pc = 0; pc < 12; pc += 1) {
        let energy = 0;
        // Sum harmonic energy across musical octaves C2..B5
        for (let oct = 2; oct <= 5; oct += 1) {
          const midi = (oct + 1) * 12 + pc;
          const freq = midiToFreq(midi);
          energy += goertzelPower(slice, sampleRate, freq);
        }
        chroma[pc] = Math.sqrt(energy);
      }
    }

    const chromaNorm = Math.hypot(...chroma) || 1;
    const normChroma = chroma.map((v) => v / chromaNorm);

    let best = candidates[0];
    let bestScore = -1;
    for (const cand of candidates) {
      let dot = 0;
      for (let i = 0; i < 12; i += 1) dot += normChroma[i] * cand.vec[i];
      // Slight preference for clean triads unless 7th is clearly present
      if (cand.quality === "maj7" || cand.quality === "min7") dot *= 0.94;
      if (dot > bestScore) {
        bestScore = dot;
        best = cand;
      }
    }

    rootVotes[best.root] += 1;
    bars.push({
      id: `bar-${barIdx}-${Date.now()}`,
      root: best.root,
      quality: best.quality,
      octave: best.root >= 7 ? 3 : 4,
      inversion: 0,
      beats: 4,
      confidence: Math.round(Math.min(0.99, Math.max(0.4, bestScore)) * 100),
    });
  }

  let topRoot = 0;
  for (let i = 1; i < 12; i += 1) {
    if (rootVotes[i] > rootVotes[topRoot]) topRoot = i;
  }
  const minorBars = bars.filter((b) => b.root === topRoot && (b.quality === "min" || b.quality === "min7")).length;
  const keyLabel = `${NOTE_NAMES[topRoot]} ${minorBars > bars.length * 0.25 ? "Minor" : "Major"}`;

  return {
    bpm,
    keyLabel,
    durationSec: buffer.duration,
    bars,
  };
}

// ============================================================================
// Standard MIDI File (.mid) Binary Exporter — Drag & Drop directly into FL Studio!
// ============================================================================
function writeVarLen(value: number): number[] {
  let v = Math.max(0, Math.floor(value));
  const bytes = [v & 0x7f];
  v >>= 7;
  while (v > 0) {
    bytes.unshift((v & 0x7f) | 0x80);
    v >>= 7;
  }
  return bytes;
}

function uint32BE(n: number): number[] {
  return [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff];
}

function uint16BE(n: number): number[] {
  return [(n >>> 8) & 0xff, n & 0xff];
}

function makeTrackChunk(events: { tick: number; bytes: number[] }[]): number[] {
  const sorted = [...events].sort((a, b) => a.tick - b.tick);
  const body: number[] = [];
  let prevTick = 0;
  for (const ev of sorted) {
    const delta = Math.max(0, Math.round(ev.tick - prevTick));
    prevTick = ev.tick;
    body.push(...writeVarLen(delta), ...ev.bytes);
  }
  // End of Track meta event
  body.push(0x00, 0xff, 0x2f, 0x00);
  // "MTrk"
  return [0x4d, 0x54, 0x72, 0x6b, ...uint32BE(body.length), ...body];
}

function trackNameBytes(name: string): number[] {
  const ascii = Array.from(name).map((ch) => ch.charCodeAt(0) & 0x7f);
  return [0xff, 0x03, ...writeVarLen(ascii.length), ...ascii];
}

export function exportChordsToMidi(
  bars: ChordBar[],
  bpm: number,
  options: { pattern: RhythmPattern; includeBass: boolean; title?: string },
): Blob {
  const ppq = 480;
  const safeBpm = Math.max(40, Math.min(240, Math.round(bpm)));
  const microPerQuarter = Math.round(60_000_000 / safeBpm);

  // Track 0: Tempo & Time Signature
  const metaTrack = makeTrackChunk([
    { tick: 0, bytes: trackNameBytes(options.title || "saigondualuoi FL Chords") },
    {
      tick: 0,
      bytes: [
        0xff,
        0x51,
        0x03,
        (microPerQuarter >>> 16) & 0xff,
        (microPerQuarter >>> 8) & 0xff,
        microPerQuarter & 0xff,
      ],
    },
    { tick: 0, bytes: [0xff, 0x58, 0x04, 0x04, 0x02, 0x18, 0x08] },
  ]);

  // Track 1: Chords (Channel 0)
  const chordEvents: { tick: number; bytes: number[] }[] = [
    { tick: 0, bytes: trackNameBytes("FL Piano Roll Chords") },
    { tick: 0, bytes: [0xc0, 0x00] }, // Acoustic Grand Piano
  ];

  // Track 2: Bass Root Notes (Channel 1)
  const bassEvents: { tick: number; bytes: number[] }[] = [
    { tick: 0, bytes: trackNameBytes("Bass Root Notes") },
    { tick: 0, bytes: [0xc1, 0x26] }, // Synth Bass
  ];

  let cursorTick = 0;
  for (const bar of bars) {
    const barTicks = bar.beats * ppq;
    const notes = getChordMidiNotes(bar);
    const bassNote = Math.max(28, notes[0] - 12);

    if (options.pattern === "block") {
      notes.forEach((note, idx) => {
        const start = cursorTick + idx * 12; // subtle human strum
        const end = cursorTick + barTicks - 20;
        chordEvents.push({ tick: start, bytes: [0x90, note, 92] });
        chordEvents.push({ tick: end, bytes: [0x80, note, 0] });
      });
    } else if (options.pattern === "pulse") {
      const step = ppq; // 1 beat hits
      for (let b = 0; b < bar.beats; b += 1) {
        const start = cursorTick + b * step;
        const end = start + Math.floor(step * 0.72);
        const vel = b === 0 ? 104 : 84;
        for (const note of notes) {
          chordEvents.push({ tick: start, bytes: [0x90, note, vel] });
          chordEvents.push({ tick: end, bytes: [0x80, note, 0] });
        }
      }
    } else if (options.pattern === "arp") {
      const step = ppq / 2; // 8th-note arpeggio
      const steps = bar.beats * 2;
      for (let s = 0; s < steps; s += 1) {
        const note = notes[s % notes.length];
        const start = cursorTick + s * step;
        const end = start + Math.floor(step * 0.85);
        chordEvents.push({ tick: start, bytes: [0x90, note, s % 2 === 0 ? 96 : 78] });
        chordEvents.push({ tick: end, bytes: [0x80, note, 0] });
      }
    } else {
      // Ballad broken pattern: low root + rolling upper voices
      const half = barTicks / 2;
      for (let h = 0; h < 2; h += 1) {
        notes.forEach((note, idx) => {
          const start = cursorTick + h * half + idx * (ppq / 4);
          const end = cursorTick + (h + 1) * half - 20;
          if (start < end) {
            chordEvents.push({ tick: start, bytes: [0x90, note, h === 0 ? 94 : 80] });
            chordEvents.push({ tick: end, bytes: [0x80, note, 0] });
          }
        });
      }
    }

    if (options.includeBass) {
      bassEvents.push({ tick: cursorTick, bytes: [0x91, bassNote, 102] });
      bassEvents.push({ tick: cursorTick + barTicks - 20, bytes: [0x81, bassNote, 0] });
    }

    cursorTick += barTicks;
  }

  const tracks = options.includeBass
    ? [metaTrack, makeTrackChunk(chordEvents), makeTrackChunk(bassEvents)]
    : [metaTrack, makeTrackChunk(chordEvents)];

  // "MThd" header: format 1, trackCount, ppq
  const header = [
    0x4d,
    0x54,
    0x68,
    0x64,
    ...uint32BE(6),
    ...uint16BE(1),
    ...uint16BE(tracks.length),
    ...uint16BE(ppq),
  ];

  const allBytes = new Uint8Array([...header, ...tracks.flat()]);
  return new Blob([allBytes], { type: "audio/midi" });
}

export function exportChordSheetText(bars: ChordBar[], bpm: number, title: string): Blob {
  const lines = [
    `SAIGONDUALUOI PRODUCER LAB — CHORD SHEET`,
    `Dự án: ${title}`,
    `BPM: ${bpm} | Nhịp: 4/4 | Tổng ô nhịp: ${bars.length}`,
    `--------------------------------------------------`,
    "",
    ...bars.map((bar, idx) => {
      const name = formatChordName(bar.root, bar.quality);
      const notes = getChordMidiNotes(bar)
        .map((m) => formatMidiNoteName(m, true))
        .join(" - ");
      return `Bar ${String(idx + 1).padStart(2, "0")}: ${name.padEnd(8)} | FL Studio notes: ${notes}`;
    }),
  ];
  return new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
}

/**
 * Generates an official FL Studio 21+ Piano Roll Python Script (.pyscript).
 * Copy to: Documents/Image-Line/FL Studio/Settings/Piano roll scripts/
 * Run inside FL Studio Piano Roll -> Tools -> Scripting -> <this file>
 */
export function exportChordsToFlPyScript(
  bars: ChordBar[],
  bpm: number,
  options: { pattern: RhythmPattern; includeBass: boolean; title?: string },
): Blob {
  const events: { note: number; startBeat: number; lengthBeat: number; velocity: number }[] = [];
  let cursorBeat = 0;

  for (const bar of bars) {
    const notes = getChordMidiNotes(bar);
    const bassNote = Math.max(28, notes[0] - 12);

    if (options.pattern === "block") {
      notes.forEach((n, i) => {
        events.push({
          note: n,
          startBeat: cursorBeat + i * 0.025,
          lengthBeat: Math.max(0.25, bar.beats - 0.05),
          velocity: 0.78,
        });
      });
    } else if (options.pattern === "pulse") {
      for (let b = 0; b < bar.beats; b += 1) {
        for (const n of notes) {
          events.push({
            note: n,
            startBeat: cursorBeat + b,
            lengthBeat: 0.72,
            velocity: b === 0 ? 0.85 : 0.7,
          });
        }
      }
    } else if (options.pattern === "arp") {
      const steps = bar.beats * 2;
      for (let s = 0; s < steps; s += 1) {
        events.push({
          note: notes[s % notes.length],
          startBeat: cursorBeat + s * 0.5,
          lengthBeat: 0.44,
          velocity: s % 2 === 0 ? 0.82 : 0.66,
        });
      }
    } else {
      const half = bar.beats / 2;
      for (let h = 0; h < 2; h += 1) {
        notes.forEach((n, i) => {
          const st = cursorBeat + h * half + i * 0.25;
          const len = Math.max(0.25, cursorBeat + (h + 1) * half - st - 0.04);
          events.push({ note: n, startBeat: st, lengthBeat: len, velocity: h === 0 ? 0.8 : 0.68 });
        });
      }
    }

    if (options.includeBass) {
      events.push({
        note: bassNote,
        startBeat: cursorBeat,
        lengthBeat: Math.max(0.5, bar.beats - 0.05),
        velocity: 0.86,
      });
    }
    cursorBeat += bar.beats;
  }

  const pyRows = events
    .map(
      (e) =>
        `    (${e.note}, ${e.startBeat.toFixed(3)}, ${e.lengthBeat.toFixed(3)}, ${e.velocity.toFixed(2)}),`,
    )
    .join("\n");

  const safeName = (options.title || "saigondualuoi Chords").replace(/["\\]/g, "");
  const script = `# saigondualuoi Producer Lab — FL Studio 21+ Piano Roll Script
# Project: ${safeName} | Suggested BPM: ${bpm} | Pattern: ${options.pattern}
# Install: Copy to Documents/Image-Line/FL Studio/Settings/Piano roll scripts/
# Usage: Open Piano Roll -> Tools -> Scripting -> run this script

import flpianoroll as flp

NOTES = [
${pyRows}
]

def apply():
    ppq = flp.score.PPQ
    flp.score.clearNotes()
    for midi_num, start_beat, len_beat, vel in NOTES:
        note = flp.Note()
        note.number = int(midi_num)
        note.time = int(round(start_beat * ppq))
        note.length = max(1, int(round(len_beat * ppq)))
        note.velocity = float(vel)
        flp.score.addNote(note)

apply()
`;

  return new Blob([script], { type: "text/x-python;charset=utf-8" });
}

// ============================================================================
// Browser Vocal Remover / Karaoke Splitter (Mid-Side + Low-Pass Bass Retention)
// + Real 16-bit PCM WAV Encoder
// ============================================================================
export interface SplitAudioStems {
  instrumental: AudioBuffer;
  vocal: AudioBuffer;
}

export function splitVocalAndBeat(ctx: BaseAudioContext, source: AudioBuffer): SplitAudioStems {
  const sr = source.sampleRate;
  const len = source.length;
  const left = source.getChannelData(0);
  const right = source.numberOfChannels > 1 ? source.getChannelData(1) : left;

  const instBuf = ctx.createBuffer(2, len, sr);
  const vocBuf = ctx.createBuffer(2, len, sr);
  const instL = instBuf.getChannelData(0);
  const instR = instBuf.getChannelData(1);
  const vocL = vocBuf.getChannelData(0);
  const vocR = vocBuf.getChannelData(1);

  // Single-pole filter coefficients:
  // 1) Low-pass ~150 Hz to KEEP kick drum & 808 sub-bass inside the Beat stem
  // 2) High-pass ~180 Hz + Low-pass ~4800 Hz for the Center Vocal stem
  const alphaSub = 1 - Math.exp((-2 * Math.PI * 150) / sr);
  const alphaVocLow = 1 - Math.exp((-2 * Math.PI * 180) / sr);
  const alphaVocHigh = 1 - Math.exp((-2 * Math.PI * 4800) / sr);

  let lpSub = 0;
  let lpVocLow = 0;
  let lpVocHigh = 0;

  for (let i = 0; i < len; i += 1) {
    const l = left[i];
    const r = right[i];
    const mid = 0.5 * (l + r);
    const side = 0.5 * (l - r);

    // Sub-bass energy from Mid (keeps kick + 808 solid in instrumental!)
    lpSub += alphaSub * (mid - lpSub);

    // Vocal isolation = Mid high-passed > 180 Hz and low-passed < 4.8 kHz
    lpVocLow += alphaVocLow * (mid - lpVocLow);
    const midNoSub = mid - lpVocLow;
    lpVocHigh += alphaVocHigh * (midNoSub - lpVocHigh);

    // Soft-attenuate side bleed from vocal focus
    const vocSample = Math.max(-1, Math.min(1, lpVocHigh * 1.12));
    vocL[i] = vocSample;
    vocR[i] = vocSample;

    // Instrumental = Stereo Side + Preserved Sub-Bass + High Air (> 4.8 kHz)
    const highAir = midNoSub - lpVocHigh;
    const baseInst = lpSub + highAir * 0.55;
    instL[i] = Math.max(-1, Math.min(1, baseInst + side * 1.18));
    instR[i] = Math.max(-1, Math.min(1, baseInst - side * 1.18));
  }

  return { instrumental: instBuf, vocal: vocBuf };
}

export function encodeWav(buffer: AudioBuffer, bits: 16 | 32 = 16): Blob {
  const numChannels = Math.min(2, buffer.numberOfChannels);
  const sampleRate = buffer.sampleRate;
  const numFrames = buffer.length;
  const bytesPerSample = bits / 8;
  const float = bits === 32;
  const header = float ? 56 : 44;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const arrayBuffer = new ArrayBuffer(header + dataSize);
  const view = new DataView(arrayBuffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, "RIFF");
  view.setUint32(4, header - 8 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, float ? 3 : 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bits, true);
  if (float) {
    writeStr(36, "fact");
    view.setUint32(40, 4, true);
    view.setUint32(44, numFrames, true);
  }
  writeStr(header - 8, "data");
  view.setUint32(header - 4, dataSize, true);

  const ch0 = buffer.getChannelData(0);
  const ch1 = numChannels > 1 ? buffer.getChannelData(1) : ch0;

  let offset = header;
  for (let i = 0; i < numFrames; i += 1) {
    if (float) {
      // Preserve peaks outside [-1, 1] for gain staging in a DAW.
      view.setFloat32(offset, ch0[i], true);
      if (numChannels > 1) view.setFloat32(offset + 4, ch1[i], true);
      offset += blockAlign;
      continue;
    }
    const s0 = Math.max(-1, Math.min(1, ch0[i]));
    view.setInt16(offset, s0 < 0 ? s0 * 0x8000 : s0 * 0x7fff, true);
    offset += 2;
    if (numChannels > 1) {
      const s1 = Math.max(-1, Math.min(1, ch1[i]));
      view.setInt16(offset, s1 < 0 ? s1 * 0x8000 : s1 * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: "audio/wav" });
}
