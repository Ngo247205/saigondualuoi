"use client";

import * as React from "react";
import {
  AudioWaveform,
  Cable,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileAudio,
  FileText,
  HelpCircle,
  Info,
  Keyboard,
  Layers,
  Link2,
  Mic,
  Music2,
  Pause,
  Play,
  Plus,
  Radio,
  RotateCcw,
  Sliders,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Volume2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuroraVisualizer } from "@/components/producer/aurora-visualizer";
import { StemWaveforms } from "@/components/producer/stem-waveforms";
import { parseMusicLink, type MusicEmbed } from "@/lib/music-links";
import { decodeForSeparation, isolateVocals, type SeparationProgress } from "@/lib/vocal-separation";
import {
  analyzeAudioBuffer,
  CHORD_PRESETS,
  encodeWav,
  exportChordsToFlPyScript,
  exportChordSheetText,
  exportChordsToMidi,
  formatChordName,
  formatMidiNoteName,
  getChordMidiNotes,
  getPitchAurora,
  midiToFreq,
  NOTE_NAMES,
  QUALITY_LABELS,
  splitVocalAndBeat,
  type ChordBar,
  type ChordQuality,
  type RhythmPattern,
  type SplitAudioStems,
} from "@/lib/producer-music";

const ALL_QUALITIES: ChordQuality[] = [
  "maj",
  "min",
  "maj7",
  "min7",
  "7",
  "sus2",
  "sus4",
  "dim",
  "add9",
];

const PATTERN_LABELS: Record<RhythmPattern, string> = {
  block: "Block Chords (Đệm nền)",
  pulse: "EDM / Vinahouse Pulse",
  arp: "Arpeggio (Rải nốt)",
  ballad: "Ballad Broken (Êm ái)",
};

const BLACK_PCS = new Set([1, 3, 6, 8, 10]);

// Typing-keyboard-to-piano mapping (FL Studio style: A W S E D F T G Y H U J K)
const KEYBOARD_MIDI_MAP: Record<string, number> = {
  a: 60, // C4 (FL C5)
  w: 61,
  s: 62,
  e: 63,
  d: 64,
  f: 65,
  t: 66,
  g: 67,
  y: 68,
  h: 69,
  u: 70,
  j: 71,
  k: 72,
  o: 73,
  l: 74,
};

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function safeSlug(input: string): string {
  const cleaned = input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return cleaned || "saigondualuoi-producer";
}

function formatSec(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

export function ProducerStudio() {
  const [activeTab, setActiveTab] = React.useState<"chords" | "vocal">("chords");

  // =========================================================================
  // TAB 1 STATE: Chordify Analyzer + FL Studio Piano Roll & MIDI Builder
  // =========================================================================
  const [projectTitle, setProjectTitle] = React.useState("V-Pop Ballad Cảm Xúc");
  const [bpm, setBpm] = React.useState(84);
  const [keyLabel, setKeyLabel] = React.useState("C Major");
  const [pattern, setPattern] = React.useState<RhythmPattern>("ballad");
  const [includeBass, setIncludeBass] = React.useState(true);
  const [metronome, setMetronome] = React.useState(false);
  const [flNotation, setFlNotation] = React.useState(true);
  const [bars, setBars] = React.useState<ChordBar[]>(() =>
    CHORD_PRESETS[0].bars.map((b, i) => ({ ...b, id: `init-${i}` })),
  );
  const [selectedBarIdx, setSelectedBarIdx] = React.useState(0);
  const [isPlayingChords, setIsPlayingChords] = React.useState(false);
  const [playingBarIdx, setPlayingBarIdx] = React.useState<number | null>(null);
  const [analyzingAudio, setAnalyzingAudio] = React.useState(false);
  const [showFlGuide, setShowFlGuide] = React.useState(false);
  const [midiOutName, setMidiOutName] = React.useState<string | null>(null);
  const [activeAnalyser, setActiveAnalyser] = React.useState<AnalyserNode | null>(null);
  const [typingPiano, setTypingPiano] = React.useState(false);
  const [manualPressedMidi, setManualPressedMidi] = React.useState<number | null>(null);
  const [sparkPulse, setSparkPulse] = React.useState<{ midi: number; seq: number } | null>(null);
  const [refLinkInput, setRefLinkInput] = React.useState("");
  const [refEmbed, setRefEmbed] = React.useState<MusicEmbed | null>(null);
  const [refLinkError, setRefLinkError] = React.useState("");
  const [directUrlInput, setDirectUrlInput] = React.useState("");
  const [loadingDirectUrl, setLoadingDirectUrl] = React.useState(false);
  const tapTimesRef = React.useRef<number[]>([]);

  const chordAudioCtxRef = React.useRef<AudioContext | null>(null);
  const chordAnalyserRef = React.useRef<AnalyserNode | null>(null);
  const midiOutputRef = React.useRef<{ send: (data: number[], timestamp?: number) => void } | null>(null);
  const playTimerRef = React.useRef<number | null>(null);
  const chordFileInputRef = React.useRef<HTMLInputElement>(null);

  // =========================================================================
  // TAB 2 STATE: Vocal Remover / Beat Splitter & Local Video Audio Extractor
  // =========================================================================
  const [sourceFileName, setSourceFileName] = React.useState<string>("");
  const [sourceBuffer, setSourceBuffer] = React.useState<AudioBuffer | null>(null);
  const [stems, setStems] = React.useState<SplitAudioStems | null>(null);
  const [mode, setMode] = React.useState<"uvr" | "demucs" | "fast">("uvr");
  const [denoise, setDenoise] = React.useState(false);
  const [wavBits, setWavBits] = React.useState<16 | 32>(32);
  const [progress, setProgress] = React.useState<SeparationProgress | null>(null);
  const [splitError, setSplitError] = React.useState("");
  const jobRef = React.useRef<AbortController | null>(null);
  const splitting = progress !== null;
  const busy = splitting || loadingDirectUrl || analyzingAudio;
  const [vocalGain, setVocalGain] = React.useState(100);
  const [beatGain, setBeatGain] = React.useState(0);
  const [playbackRate, setPlaybackRate] = React.useState(1.0);
  const [isPlayingStem, setIsPlayingStem] = React.useState(false);
  const [stemOffset, setStemOffset] = React.useState(0);
  const [stemCurrentTime, setStemCurrentTime] = React.useState(0);

  const stemCtxRef = React.useRef<AudioContext | null>(null);
  const stemAnalyserRef = React.useRef<AnalyserNode | null>(null);
  const instNodeRef = React.useRef<AudioBufferSourceNode | null>(null);
  const vocNodeRef = React.useRef<AudioBufferSourceNode | null>(null);
  const instGainNodeRef = React.useRef<GainNode | null>(null);
  const vocGainNodeRef = React.useRef<GainNode | null>(null);
  const playbackClock = React.useRef({ time: 0, offset: 0, rate: 1 });
  const stemRafRef = React.useRef<number | null>(null);
  const vocalFileInputRef = React.useRef<HTMLInputElement>(null);

  const safeSelectedIdx = Math.min(selectedBarIdx, Math.max(0, bars.length - 1));
  const selectedBar = bars[safeSelectedIdx];

  // Clean up audio nodes on unmount
  React.useEffect(() => {
    return () => {
      if (playTimerRef.current) window.clearTimeout(playTimerRef.current);
      jobRef.current?.abort();
      if (stemRafRef.current) cancelAnimationFrame(stemRafRef.current);
      try {
        instNodeRef.current?.stop();
        vocNodeRef.current?.stop();
      } catch {
        // ignore already stopped
      }
      void chordAudioCtxRef.current?.close();
      void stemCtxRef.current?.close();
    };
  }, []);

  // =========================================================================
  // Web Audio Polyphonic Synth (wired to live AnalyserNode) & Web MIDI Out
  // =========================================================================
  const ensureChordCtx = React.useCallback(() => {
    if (!chordAudioCtxRef.current || chordAudioCtxRef.current.state === "closed") {
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.82;
      analyser.connect(ctx.destination);
      chordAudioCtxRef.current = ctx;
      chordAnalyserRef.current = analyser;
      setActiveAnalyser(analyser);
    }
    if (chordAudioCtxRef.current.state === "suspended") {
      void chordAudioCtxRef.current.resume();
    }
    return {
      ctx: chordAudioCtxRef.current,
      dest: chordAnalyserRef.current ?? chordAudioCtxRef.current.destination,
    };
  }, []);

  const connectLiveMidiOut = async () => {
    if (typeof navigator === "undefined" || !("requestMIDIAccess" in navigator)) {
      toast.info("Trình duyệt không hỗ trợ Web MIDI trực tiếp. Hãy dùng nút Xuất MIDI (.mid) hoặc FL Script (.pyscript).");
      return;
    }
    try {
      const access = await (navigator as Navigator & {
        requestMIDIAccess: () => Promise<{
          outputs: Map<string, { name?: string; send: (data: number[], ts?: number) => void }>;
        }>;
      }).requestMIDIAccess();
      const outputs = Array.from(access.outputs.values());
      if (outputs.length === 0) {
        toast.info("Chưa phát hiện cổng MIDI ảo (ví dụ loopMIDI). Cài loopMIDI trên Windows để bắn nốt live vào FL Studio, hoặc dùng ngay file .mid / .pyscript!");
        return;
      }
      const preferred =
        outputs.find((o) => /loopmidi|fl|virtual|iac/i.test(o.name ?? "")) ?? outputs[0];
      midiOutputRef.current = preferred;
      setMidiOutName(preferred.name ?? "MIDI Out");
      toast.success(`Đã nối cổng MIDI trực tiếp: ${preferred.name ?? "MIDI Out"}! Mở FL Studio MIDI Settings để nhận nốt live.`);
    } catch {
      toast.error("Không thể truy cập cổng Web MIDI (cần cấp quyền MIDI trong trình duyệt).");
    }
  };

  const playNote = React.useCallback((midi: number, durationSec = 0.7, gainPeak = 0.14, delaySec = 0) => {
    const { ctx, dest } = ensureChordCtx();
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = "triangle";
    osc2.type = "sine";
    const freq = midiToFreq(midi);
    osc.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2600, now);
    filter.frequency.exponentialRampToValueAtTime(820, now + durationSec);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + durationSec + 0.04);
    osc2.stop(now + durationSec + 0.04);

    // Optional live Web MIDI Out straight to FL Studio (via loopMIDI / hardware)
    if (midiOutputRef.current) {
      const startMs = performance.now() + delaySec * 1000;
      const endMs = startMs + durationSec * 1000;
      try {
        midiOutputRef.current.send([0x90, midi & 0x7f, 96], startMs);
        midiOutputRef.current.send([0x80, midi & 0x7f, 0], endMs);
      } catch {
        // ignore disconnected port
      }
    }
  }, [ensureChordCtx]);

  const playClick = React.useCallback((accent: boolean, delaySec = 0) => {
    const { ctx, dest } = ensureChordCtx();
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(accent ? 1320 : 880, now);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.06);
  }, [ensureChordCtx]);

  const auditionBar = React.useCallback(
    (bar: ChordBar, currentBpm: number, pat: RhythmPattern, withBass: boolean, withMetro: boolean) => {
      const beatSec = 60 / currentBpm;
      const barSec = beatSec * bar.beats;
      const notes = getChordMidiNotes(bar);
      const bassMidi = Math.max(28, notes[0] - 12);

      if (pat === "block") {
        notes.forEach((m, i) => playNote(m, barSec * 0.92, 0.11, i * 0.02));
      } else if (pat === "pulse") {
        for (let b = 0; b < bar.beats; b += 1) {
          notes.forEach((m) => playNote(m, beatSec * 0.65, b === 0 ? 0.11 : 0.08, b * beatSec));
        }
      } else if (pat === "arp") {
        const steps = bar.beats * 2;
        for (let s = 0; s < steps; s += 1) {
          playNote(notes[s % notes.length], beatSec * 0.55, 0.13, s * (beatSec / 2));
        }
      } else {
        for (let h = 0; h < 2; h += 1) {
          notes.forEach((m, i) =>
            playNote(m, barSec * 0.48, h === 0 ? 0.11 : 0.085, h * (barSec / 2) + i * (beatSec / 4)),
          );
        }
      }

      if (withBass) {
        playNote(bassMidi, barSec * 0.9, 0.16, 0);
      }
      if (withMetro) {
        for (let b = 0; b < bar.beats; b += 1) {
          playClick(b === 0, b * beatSec);
        }
      }
    },
    [playClick, playNote],
  );

  const stopChordPlayback = React.useCallback(() => {
    if (playTimerRef.current) {
      window.clearTimeout(playTimerRef.current);
      playTimerRef.current = null;
    }
    setIsPlayingChords(false);
    setPlayingBarIdx(null);
  }, []);

  const togglePlayProgression = () => {
    if (isPlayingChords) {
      stopChordPlayback();
      return;
    }
    if (bars.length === 0) return;
    setIsPlayingChords(true);

    let cursor = safeSelectedIdx;
    const step = () => {
      const currentBar = bars[cursor];
      if (!currentBar) {
        stopChordPlayback();
        return;
      }
      setPlayingBarIdx(cursor);
      setSelectedBarIdx(cursor);
      auditionBar(currentBar, bpm, pattern, includeBass, metronome);
      const barMs = (60 / bpm) * currentBar.beats * 1000;
      cursor = (cursor + 1) % bars.length;
      playTimerRef.current = window.setTimeout(step, barMs);
    };
    step();
  };

  const applyPreset = (presetId: string) => {
    const preset = CHORD_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    stopChordPlayback();
    setProjectTitle(preset.name);
    setBpm(preset.bpm);
    setKeyLabel(preset.keyLabel);
    setPattern(preset.pattern);
    setBars(preset.bars.map((b, idx) => ({ ...b, id: `${preset.id}-${idx}-${Date.now()}` })));
    setSelectedBarIdx(0);
    toast.success(`Đã nạp mẫu hợp âm “${preset.name}” (${preset.bpm} BPM).`);
  };

  const updateSelectedBar = (patch: Partial<ChordBar>) => {
    setBars((prev) => {
      const next = prev.map((b, idx) => (idx === safeSelectedIdx ? { ...b, ...patch } : b));
      const updated = next[safeSelectedIdx];
      if (updated && !isPlayingChords) {
        auditionBar(updated, bpm, "block", includeBass, false);
      }
      return next;
    });
  };

  const addBar = () => {
    if (bars.length >= 32) {
      toast.info("Tối đa 32 ô nhịp mỗi vòng hợp âm.");
      return;
    }
    const base = selectedBar ?? { root: 0, quality: "maj" as ChordQuality, octave: 4, inversion: 0 as const, beats: 4 };
    const nextBar: ChordBar = {
      id: `bar-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      root: base.root,
      quality: base.quality,
      octave: base.octave,
      inversion: base.inversion,
      beats: 4,
    };
    setBars((prev) => [...prev, nextBar]);
    setSelectedBarIdx(bars.length);
  };

  const removeBar = (index: number) => {
    if (bars.length <= 1) return;
    stopChordPlayback();
    setBars((prev) => prev.filter((_, i) => i !== index));
    setSelectedBarIdx((prev) => Math.max(0, Math.min(prev, bars.length - 2)));
  };

  const runChordAnalysisOnBuffer = (buffer: AudioBuffer, name: string) => {
    stopChordPlayback();
    const res = analyzeAudioBuffer(buffer);
    setProjectTitle(name.replace(/\.[^.]+$/, "") || "Phân tích hợp âm");
    setBpm(res.bpm);
    setKeyLabel(res.keyLabel);
    setBars(res.bars);
    setSelectedBarIdx(0);
    setActiveTab("chords");
    toast.success(
      `Đã phân tích xong: ${res.bpm} BPM · Tông ước lượng ${res.keyLabel} · ${res.bars.length} ô nhịp!`,
    );
  };

  const handleAnalyzeAudioFile = async (file: File) => {
    if (file.size > 60 * 1024 * 1024) {
      toast.error("Tệp tối đa 60 MB để xử lý mượt trong trình duyệt.");
      return;
    }
    setAnalyzingAudio(true);
    try {
      const decoded = await decodeForSeparation(file);
      runChordAnalysisOnBuffer(decoded, file.name);
      // Don't start a large model download when only analyzing chords.
      selectSource(decoded, file.name);
    } catch {
      toast.error("Không thể giải mã âm thanh từ tệp này. Hãy dùng MP3, WAV, OGG, M4A hoặc MP4/WEBM có âm thanh.");
    } finally {
      setAnalyzingAudio(false);
    }
  };

  const handleExportMidi = () => {
    if (bars.length === 0) return;
    const blob = exportChordsToMidi(bars, bpm, {
      pattern,
      includeBass,
      title: projectTitle,
    });
    triggerDownload(blob, `${safeSlug(projectTitle)}-${bpm}bpm-flstudio.mid`);
    toast.success("Đã xuất tệp MIDI (.mid)! Kéo thả trực tiếp vào Piano Roll trong FL Studio.");
  };

  const handleExportFlPyScript = () => {
    if (bars.length === 0) return;
    const blob = exportChordsToFlPyScript(bars, bpm, {
      pattern,
      includeBass,
      title: projectTitle,
    });
    triggerDownload(blob, `${safeSlug(projectTitle)}_fl_chords.pyscript`);
    toast.success("Đã tải FL Studio 21+ Piano Roll Script (.pyscript)! Chép vào thư mục Piano roll scripts để vẽ nốt 1 chạm.");
  };

  const handleExportChordSheet = () => {
    if (bars.length === 0) return;
    const blob = exportChordSheetText(bars, bpm, projectTitle);
    triggerDownload(blob, `${safeSlug(projectTitle)}-chords.txt`);
    toast.success("Đã tải bảng hợp âm (.txt).");
  };

  // =========================================================================
  // TAB 2: Vocal / Beat Splitter Playback & Waveform
  // =========================================================================
  const stopStemPlayback = React.useCallback(() => {
    if (stemRafRef.current) {
      cancelAnimationFrame(stemRafRef.current);
      stemRafRef.current = null;
    }
    try {
      instNodeRef.current?.stop();
      vocNodeRef.current?.stop();
    } catch {
      // ignore
    }
    instNodeRef.current = null;
    vocNodeRef.current = null;
    setIsPlayingStem(false);
  }, []);

  // Update live mix gains while playing
  React.useEffect(() => {
    const now = stemCtxRef.current?.currentTime ?? 0;
    instGainNodeRef.current?.gain.setTargetAtTime(beatGain / 100, now, 0.008);
    vocGainNodeRef.current?.gain.setTargetAtTime(vocalGain / 100, now, 0.008);
  }, [beatGain, vocalGain]);

  React.useEffect(() => {
    const clock = playbackClock.current;
    const now = stemCtxRef.current?.currentTime ?? 0;
    clock.offset += Math.max(0, now - clock.time) * clock.rate;
    clock.time = now;
    clock.rate = playbackRate;
    if (instNodeRef.current) instNodeRef.current.playbackRate.value = playbackRate;
    if (vocNodeRef.current) vocNodeRef.current.playbackRate.value = playbackRate;
  }, [playbackRate]);


  const startStemPlayback = (fromSec: number) => {
    if (!stems || !sourceBuffer) return;
    stopStemPlayback();
    if (!stemCtxRef.current || stemCtxRef.current.state === "closed") {
      const sctx = new AudioContext();
      const san = sctx.createAnalyser();
      san.fftSize = 256;
      san.smoothingTimeConstant = 0.82;
      san.connect(sctx.destination);
      stemCtxRef.current = sctx;
      stemAnalyserRef.current = san;
    }
    const ctx = stemCtxRef.current;
    const analyser = stemAnalyserRef.current;
    if (analyser) setActiveAnalyser(analyser);
    if (ctx.state === "suspended") void ctx.resume();

    const instSrc = ctx.createBufferSource();
    const vocSrc = ctx.createBufferSource();
    instSrc.buffer = stems.instrumental;
    vocSrc.buffer = stems.vocal;
    instSrc.playbackRate.value = playbackRate;
    vocSrc.playbackRate.value = playbackRate;

    const instGain = ctx.createGain();
    const vocGain = ctx.createGain();
    instGain.gain.value = beatGain / 100;
    vocGain.gain.value = vocalGain / 100;

    instSrc.connect(instGain);
    vocSrc.connect(vocGain);
    instGain.connect(analyser ?? ctx.destination);
    vocGain.connect(analyser ?? ctx.destination);

    const safeFrom = Math.max(0, Math.min(fromSec, Math.max(0, sourceBuffer.duration - 0.1)));
    // Schedule both stems on the same audio frame to preserve phase.
    const startTime = ctx.currentTime + 0.015;
    instSrc.start(startTime, safeFrom);
    vocSrc.start(startTime, safeFrom);

    instNodeRef.current = instSrc;
    vocNodeRef.current = vocSrc;
    instGainNodeRef.current = instGain;
    vocGainNodeRef.current = vocGain;
    playbackClock.current = { time: startTime, offset: safeFrom, rate: playbackRate };
    setStemOffset(safeFrom);
    setIsPlayingStem(true);

    const tick = () => {
      if (!stemCtxRef.current || !sourceBuffer) return;
      const clock = playbackClock.current;
      const pos = clock.offset + Math.max(0, stemCtxRef.current.currentTime - clock.time) * clock.rate;
      if (pos >= sourceBuffer.duration) {
        setStemCurrentTime(0);
        setStemOffset(0);
        stopStemPlayback();
        return;
      }
      setStemCurrentTime(pos);
      stemRafRef.current = requestAnimationFrame(tick);
    };
    stemRafRef.current = requestAnimationFrame(tick);
  };

  const selectSource = (buffer: AudioBuffer | null, name: string) => {
    stopStemPlayback();
    setSourceFileName(name);
    setSourceBuffer(buffer);
    setStems(null);
    setSplitError("");
    setStemOffset(0);
    setStemCurrentTime(0);
  };

  const separateSource = async (source: AudioBuffer) => {
    const job = new AbortController();
    jobRef.current = job;
    setProgress({ label: "Đang chuẩn bị tách giọng", percent: null });
    setSplitError("");
    try {
      const result = mode === "fast"
        ? splitVocalAndBeat(new OfflineAudioContext(2, 1, source.sampleRate), source)
        : await isolateVocals(source, mode, denoise, job.signal, setProgress);
      if (job.signal.aborted) return;
      setVocalGain(100);
      setBeatGain(0);
      setPlaybackRate(1);
      setStems(result);
    } catch (error) {
      if (!job.signal.aborted) {
        setSplitError(error instanceof Error ? error.message : "Không thể tách giọng trên thiết bị này.");
      }
    } finally {
      if (jobRef.current === job) {
        jobRef.current = null;
        setProgress(null);
      }
    }
  };

  const handleLoadVocalFile = async (file: File) => {
    if (file.size > 60 * 1024 * 1024) {
      toast.error("Tệp tối đa 60 MB để xử lý mượt trong trình duyệt.");
      return;
    }
    selectSource(null, "");
    setProgress({ label: "Đang đọc âm thanh", percent: null });
    try {
      const decoded = await decodeForSeparation(file);
      selectSource(decoded, file.name);
      await separateSource(decoded);
    } catch {
      setProgress(null);
      toast.error("Không thể giải mã âm thanh. Hỗ trợ MP3, WAV, OGG, M4A và file video cục bộ MP4/WEBM.");
    }
  };

  const handleDownloadStem = (kind: "beat" | "vocal" | "original") => {
    if (!sourceBuffer) return;
    const target =
      kind === "original" ? sourceBuffer : kind === "beat" ? stems?.instrumental : stems?.vocal;
    if (!target) return;
    const wavBlob = encodeWav(target, wavBits);
    const suffix = kind === "original" ? "audio-extracted" : kind === "beat" ? "beat-instrumental" : "vocal-isolated";
    triggerDownload(wavBlob, `${safeSlug(sourceFileName)}-${suffix}.wav`);
    toast.success(`Đã tải xuống tệp WAV (${suffix}) sẵn sàng kéo vào FL Studio!`);
  };

  // Piano Roll pitch range: C3 (48) .. B5 (83)
  const activeMidiSet = React.useMemo(() => {
    const s = new Set(selectedBar ? getChordMidiNotes(selectedBar) : []);
    if (manualPressedMidi !== null) s.add(manualPressedMidi);
    return s;
  }, [selectedBar, manualPressedMidi]);

  const { whiteKeys, blackKeys } = React.useMemo(() => {
    const whites: number[] = [];
    const blacks: { midi: number; leftPct: number }[] = [];
    for (let m = 48; m <= 79; m += 1) {
      if (!BLACK_PCS.has(m % 12)) whites.push(m);
    }
    const totalWhites = whites.length;
    let whiteIdx = 0;
    for (let m = 48; m <= 79; m += 1) {
      if (!BLACK_PCS.has(m % 12)) {
        whiteIdx += 1;
      } else {
        blacks.push({ midi: m, leftPct: (whiteIdx / totalWhites) * 100 });
      }
    }
    return { whiteKeys: whites, blackKeys: blacks };
  }, []);

  const triggerPianoKey = React.useCallback(
    (midi: number) => {
      playNote(midi, 0.78, 0.16);
      setManualPressedMidi(midi);
      setSparkPulse({ midi, seq: Date.now() });
      window.setTimeout(() => {
        setManualPressedMidi((cur) => (cur === midi ? null : cur));
      }, 360);
    },
    [playNote],
  );

  // Optional FL-Studio-style Typing Keyboard to Piano
  React.useEffect(() => {
    if (!typingPiano) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const midi = KEYBOARD_MIDI_MAP[event.key.toLowerCase()];
      if (midi) {
        event.preventDefault();
        triggerPianoKey(midi);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [typingPiano, triggerPianoKey]);

  const handleTapTempo = () => {
    const now = performance.now();
    const recent = tapTimesRef.current.filter((t) => now - t < 2500);
    recent.push(now);
    tapTimesRef.current = recent.slice(-6);
    if (recent.length >= 2) {
      let sum = 0;
      for (let i = 1; i < recent.length; i += 1) sum += recent[i] - recent[i - 1];
      const avgMs = sum / (recent.length - 1);
      const nextBpm = Math.max(60, Math.min(180, Math.round(60000 / avgMs)));
      setBpm(nextBpm);
    }
  };

  const handleOpenReferenceLink = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseMusicLink(refLinkInput);
    if (!parsed) {
      setRefLinkError("Dán liên kết HTTPS hợp lệ từ YouTube, Spotify hoặc SoundCloud.");
      return;
    }
    setRefEmbed(parsed);
    setRefLinkError("");
    toast.success(`Đã mở trình phát ${parsed.provider} tham chiếu — dùng nút Gõ nhịp BPM để khớp nhịp FL Studio!`);
  };

  const handleLoadDirectAudioUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const raw = directUrlInput.trim();
    if (!/^https:\/\/.+\.(mp3|wav|ogg|m4a|webm|mp4)(\?.*)?$/i.test(raw)) {
      toast.error("Nhập URL HTTPS trực tiếp tới tệp .mp3, .wav, .ogg, .m4a, .mp4 hoặc .webm có cho phép tải.");
      return;
    }
    setLoadingDirectUrl(true);
    try {
      const res = await fetch(raw);
      if (!res.ok) throw new Error("fetch_failed");
      const blob = await res.blob();
      if (blob.size > 60 * 1024 * 1024) {
        toast.error("Tệp vượt quá giới hạn 60 MB.");
        return;
      }
      const fname = raw.split("/").pop()?.split("?")[0] || "audio-from-url.mp3";
      const file = new File([blob], fname, { type: blob.type || "audio/mpeg" });
      await handleLoadVocalFile(file);
    } catch {
      toast.error("Không tải được URL này (máy chủ nguồn chặn CORS hoặc link không trực tiếp). Hãy tải tệp từ máy lên!");
    } finally {
      setLoadingDirectUrl(false);
    }
  };

  // Synesthetic Aurora color shifts smoothly with active chord root!
  const activeAurora = getPitchAurora(selectedBar?.root ?? 0);

  return (
    <div
      className="producer-aurora-root mx-auto w-full max-w-6xl space-y-6 pb-12"
      style={
        {
          "--p-c1": activeAurora.primary,
          "--p-c2": activeAurora.secondary,
          "--p-c3": activeAurora.nebula,
        } as React.CSSProperties
      }
    >
      {/* Hidden file inputs */}
      <input
        ref={chordFileInputRef}
        disabled={busy}
        type="file"
        accept="audio/*,video/mp4,video/webm"
        className="sr-only"
        aria-label="Tải nhạc hoặc video để phân tích hợp âm"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleAnalyzeAudioFile(f);
          e.target.value = "";
        }}
      />
      <input
        ref={vocalFileInputRef}
        disabled={busy}
        type="file"
        accept="audio/*,video/mp4,video/webm"
        className="sr-only"
        aria-label="Tải nhạc hoặc video để tách Vocal và Beat"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleLoadVocalFile(f);
          e.target.value = "";
        }}
      />

      {/* Ethereal 60fps Audio-Reactive Celestial Aurora Hero Stage */}
      <AuroraVisualizer
        analyser={activeAnalyser}
        paused={splitting}
        isPlaying={isPlayingChords || isPlayingStem}
        primaryColor={activeAurora.primary}
        secondaryColor={activeAurora.secondary}
        nebulaColor={activeAurora.nebula}
        bpm={bpm}
        height={240}
      >
        <span className="aurora-float-glyph g1" aria-hidden="true">♪</span>
        <span className="aurora-float-glyph g2" aria-hidden="true">♫</span>
        <span className="aurora-float-glyph g3" aria-hidden="true">✦</span>
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur"
                  style={{
                    borderColor: `${activeAurora.primary}66`,
                    backgroundColor: `${activeAurora.primary}22`,
                    color: activeAurora.primary,
                  }}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  saigondualuoi Sonic Aurora · {activeAurora.name}
                </span>
                {selectedBar ? (
                  <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 font-mono text-[11px] font-bold text-cyan-200 backdrop-blur">
                    {formatChordName(selectedBar.root, selectedBar.quality)} · {bpm} BPM
                  </span>
                ) : null}
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Phòng Producer Bay Bổng · Hợp Âm FL Studio & Tách Vocal
              </h1>
              <p className="text-sm leading-relaxed text-sky-100/80">
                Sóng cực quang phản ứng trực tiếp theo từng hợp âm & giai điệu. Phân tích hợp âm
                kiểu <strong>Chordify</strong>, xuất trực tiếp <strong>.mid</strong>,{" "}
                <strong>FL Studio 21+ .pyscript</strong>, bắn <strong>Web MIDI Live</strong> hoặc
                tách <strong>Vocal / Beat (.wav)</strong> ngay trong trình duyệt.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                className={
                  activeTab === "chords"
                    ? "border-teal-300/70 bg-gradient-to-r from-teal-400 to-sky-400 text-slate-950 shadow-lg shadow-teal-400/35 hover:brightness-105"
                    : "border-white/25 bg-white/10 text-white hover:bg-white/20"
                }
                onClick={() => { stopStemPlayback(); setStemOffset(stemCurrentTime); setActiveTab("chords"); }}
              >
                <Music2 className="h-4 w-4" aria-hidden="true" />
                Hợp âm & FL Studio
              </Button>
              <Button
                type="button"
                variant="outline"
                className={
                  activeTab === "vocal"
                    ? "border-teal-300/70 bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 shadow-lg shadow-cyan-400/35 hover:brightness-105"
                    : "border-white/25 bg-white/10 text-white hover:bg-white/20"
                }
                onClick={() => { stopChordPlayback(); setActiveTab("vocal"); }}
              >
                <Mic className="h-4 w-4" aria-hidden="true" />
                Tách Vocal / Beat & Video → WAV
              </Button>
            </div>
          </div>
        </div>
      </AuroraVisualizer>

      {/* =====================================================================
          TAB 1: CHORDIFY ANALYZER + FL STUDIO PIANO ROLL & MIDI EXPORTER
         ===================================================================== */}
      {activeTab === "chords" && (
        <div className="space-y-6">
          {/* Quick Presets + Audio Analyzer Upload Bar (Aurora Glass Panel) */}
          <section className="aurora-glass-panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-base font-bold">
                  <AudioWaveform className="h-5 w-5" style={{ color: activeAurora.primary }} aria-hidden="true" />
                  Bước 1: Nạp nhạc / video dò hợp âm tự động hoặc chọn vòng hợp âm Producer
                </h2>
                <p className="text-xs text-muted-foreground">
                  Hỗ trợ MP3, WAV, OGG, M4A và file video cục bộ MP4/WEBM (tự trích âm thanh, xử lý 100% trên máy bạn).
                </p>
              </div>
              <Button
                type="button"
                className="text-slate-950 shadow-lg hover:brightness-105"
                style={{
                  background: `linear-gradient(120deg, ${activeAurora.primary}, ${activeAurora.secondary})`,
                  boxShadow: `0 10px 26px -8px ${activeAurora.primary}88`,
                }}
                  disabled={busy}
                onClick={() => chordFileInputRef.current?.click()}
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                {analyzingAudio ? "Đang dò BPM & hợp âm..." : "Tải file nhạc / video dò hợp âm"}
              </Button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {CHORD_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.id)}
                  className="btn-luminous rounded-xl border border-teal-500/20 bg-background/55 px-3 py-2 text-left text-xs backdrop-blur transition hover:border-teal-400/60 hover:bg-teal-500/10"
                >
                  <strong className="block text-foreground">{preset.name}</strong>
                  <span className="text-[11px] text-muted-foreground">
                    {preset.genre} · {preset.bpm} BPM · {preset.keyLabel}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Controls + Export MIDI to FL Studio (Aurora Glass Panel) */}
          <section className="aurora-glass-panel p-5">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b pb-4">
              <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-1">
                  <Label htmlFor="prod-title">Tên dự án / vòng hợp âm</Label>
                  <Input
                    id="prod-title"
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    maxLength={80}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="prod-bpm">Nhịp độ (BPM): {bpm}</Label>
                  <div className="flex items-center gap-2">
                    <input
                      id="prod-bpm"
                      type="range"
                      min={60}
                      max={180}
                      value={bpm}
                      onChange={(e) => setBpm(Number(e.target.value))}
                      className="w-full accent-emerald-500"
                    />
                    <Badge variant="secondary">{keyLabel}</Badge>
                  </div>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="prod-pattern">Kiểu rải hợp âm (MIDI Pattern)</Label>
                  <select
                    id="prod-pattern"
                    value={pattern}
                    onChange={(e) => setPattern(e.target.value as RhythmPattern)}
                    className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                  >
                    {(Object.entries(PATTERN_LABELS) as [RhythmPattern, string][]).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-4 text-xs font-medium">
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={includeBass}
                      onChange={(e) => setIncludeBass(e.target.checked)}
                      className="h-4 w-4 accent-emerald-500"
                    />
                    Kèm track Bass Root
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={metronome}
                      onChange={(e) => setMetronome(e.target.checked)}
                      className="h-4 w-4 accent-emerald-500"
                    />
                    Metronome
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={flNotation}
                      onChange={(e) => setFlNotation(e.target.checked)}
                      className="h-4 w-4 accent-emerald-500"
                    />
                    Quãng 8 FL Studio (C5)
                  </label>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  className="text-slate-950 shadow-md hover:brightness-105"
                  style={{
                    background: `linear-gradient(120deg, ${activeAurora.primary}, ${activeAurora.secondary})`,
                  }}
                  onClick={togglePlayProgression}
                >
                  {isPlayingChords ? (
                    <>
                      <Square className="h-4 w-4 fill-current" aria-hidden="true" />
                      Dừng nghe thử
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                      Nghe vòng hợp âm
                    </>
                  )}
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={handleTapTempo}>
                  Gõ nhịp BPM ({bpm})
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={addBar}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Thêm ô nhịp
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setShowFlGuide((v) => !v)}>
                  <HelpCircle className="h-4 w-4" aria-hidden="true" />
                  Cách đưa vào FL Studio
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void connectLiveMidiOut()}
                >
                  <Cable className="h-4 w-4 text-teal-500" aria-hidden="true" />
                  {midiOutName ? `MIDI Live: ${midiOutName}` : "Nối Web MIDI Live"}
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={handleExportFlPyScript}>
                  <Code2 className="h-4 w-4 text-cyan-500" aria-hidden="true" />
                  FL Script (.pyscript)
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={handleExportChordSheet}>
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  Chord Sheet (.txt)
                </Button>
                <Button
                  type="button"
                  className="bg-gradient-to-r from-teal-500 via-cyan-500 to-sky-500 text-white shadow-md shadow-cyan-500/30 hover:brightness-105"
                  onClick={handleExportMidi}
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Xuất MIDI vào FL Studio (.mid)
                </Button>
              </div>
            </div>

            {showFlGuide ? (
              <div className="mt-4 grid gap-3 rounded-2xl border border-teal-500/30 bg-teal-500/5 p-4 text-xs sm:grid-cols-3">
                <div>
                  <strong className="text-teal-600 dark:text-teal-300">Cách 1 (Nhanh nhất — File .mid)</strong>
                  <p className="mt-1 leading-relaxed text-muted-foreground">
                    Bấm <strong>Xuất MIDI (.mid)</strong> → kéo thẳng file vừa tải thả vào kênh nhạc cụ
                    (FL Keys, FLEX, Serum…) trong <strong>FL Studio Channel Rack / Piano Roll</strong> → bấm{" "}
                    <em>Accept</em>. Đúng nhịp BPM và đủ track Bass.
                  </p>
                </div>
                <div>
                  <strong className="text-cyan-600 dark:text-cyan-300">Cách 2 (FL Studio 21+ — .pyscript)</strong>
                  <p className="mt-1 leading-relaxed text-muted-foreground">
                    Bấm <strong>FL Script (.pyscript)</strong> → chép vào{" "}
                    <code>Documents/Image-Line/FL Studio/Settings/Piano roll scripts/</code> → trong
                    Piano Roll chọn <em>Tools → Scripting</em> để vẽ nốt trực tiếp 1 chạm.
                  </p>
                </div>
                <div>
                  <strong className="text-sky-600 dark:text-sky-300">Cách 3 (Chơi Live vào FL Studio)</strong>
                  <p className="mt-1 leading-relaxed text-muted-foreground">
                    Mở phần mềm tạo cổng MIDI ảo <strong>loopMIDI</strong> → bấm{" "}
                    <strong>Nối Web MIDI Live</strong> tại đây → bật cổng đó trong{" "}
                    <em>FL Studio Options → MIDI Settings</em> để bắn nốt trực tiếp khi bấm nghe thử!
                  </p>
                </div>
              </div>
            ) : null}

            {/* Chordify-Style Bar Timeline Grid */}
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  Lưới hợp âm theo ô nhịp ({bars.length} ô nhịp · Bấm vào ô nhịp để sửa hợp âm)
                </span>
                <span>Kéo thả file .mid vào Piano Roll hoặc Channel Rack của FL Studio</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
                {bars.map((bar, idx) => {
                  const isSel = idx === safeSelectedIdx;
                  const isNow = idx === playingBarIdx;
                  const barAurora = getPitchAurora(bar.root);
                  const chordLabel = formatChordName(bar.root, bar.quality);
                  const noteNames = getChordMidiNotes(bar)
                    .map((m) => formatMidiNoteName(m, flNotation))
                    .join(" ");

                  return (
                    <div
                      key={bar.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setSelectedBarIdx(idx);
                        if (!isPlayingChords) auditionBar(bar, bpm, "block", includeBass, false);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedBarIdx(idx);
                          if (!isPlayingChords) auditionBar(bar, bpm, "block", includeBass, false);
                        }
                      }}
                      style={
                        {
                          "--bar-glow": barAurora.primary,
                          borderColor: isNow || isSel ? barAurora.primary : undefined,
                          background: isNow
                            ? `linear-gradient(135deg, ${barAurora.primary}38, ${barAurora.secondary}24)`
                            : isSel
                              ? `linear-gradient(135deg, ${barAurora.primary}20, transparent)`
                              : undefined,
                        } as React.CSSProperties
                      }
                      className={`aurora-prism-bar group cursor-pointer rounded-2xl border p-3 ${
                        isNow
                          ? "is-playing shadow-lg"
                          : isSel
                            ? "ring-1 ring-teal-400/40"
                            : "bg-muted/30"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-semibold text-muted-foreground">
                        <span>BAR {String(idx + 1).padStart(2, "0")}</span>
                        {bars.length > 1 ? (
                          <button
                            type="button"
                            aria-label={`Xóa ô nhịp ${idx + 1}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              removeBar(idx);
                            }}
                            className="opacity-0 transition group-hover:opacity-100 hover:text-destructive"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        ) : null}
                      </div>
                      <p className="mt-1 text-xl font-extrabold tracking-tight">{chordLabel}</p>
                      <p className="mt-1 truncate font-mono text-[10px] text-muted-foreground">
                        {noteNames}
                      </p>
                      {bar.confidence ? (
                        <span className="mt-1 inline-block text-[9px] text-emerald-600 dark:text-emerald-400">
                          Khớp ~{bar.confidence}%
                        </span>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Selected Bar Editor + Ethereal 3D Floating FL Studio Piano Stage */}
            {selectedBar ? (
              <div className="mt-6 grid gap-5 lg:grid-cols-12">
                {/* Left: Aurora Synesthetic Chord Inspector */}
                <div className="aurora-glass-panel space-y-4 p-4 lg:col-span-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold">
                      Sửa Bar {String(safeSelectedIdx + 1).padStart(2, "0")}:{" "}
                      <span style={{ color: activeAurora.primary }}>
                        {formatChordName(selectedBar.root, selectedBar.quality)}
                      </span>
                    </h3>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const copy = {
                          ...selectedBar,
                          id: `dup-${Date.now()}`,
                        };
                        setBars((prev) => [
                          ...prev.slice(0, safeSelectedIdx + 1),
                          copy,
                          ...prev.slice(safeSelectedIdx + 1),
                        ]);
                        setSelectedBarIdx(safeSelectedIdx + 1);
                      }}
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Nhân đôi
                    </Button>
                  </div>

                  <div>
                    <span className="mb-1.5 block text-xs font-semibold text-muted-foreground">
                      Nốt gốc (Root — tự đổi sắc Cực Quang)
                    </span>
                    <div className="grid grid-cols-6 gap-1.5">
                      {NOTE_NAMES.map((note, pc) => {
                        const noteAura = getPitchAurora(pc);
                        const isSelected = selectedBar.root === pc;
                        return (
                          <button
                            key={note}
                            type="button"
                            onClick={() => updateSelectedBar({ root: pc })}
                            style={
                              isSelected
                                ? {
                                    background: `linear-gradient(125deg, ${noteAura.primary}, ${noteAura.secondary})`,
                                    boxShadow: `0 6px 16px -4px ${noteAura.primary}99`,
                                  }
                                : undefined
                            }
                            className={`rounded-xl py-1.5 text-xs font-extrabold transition ${
                              isSelected
                                ? "scale-105 text-slate-950"
                                : "border border-teal-500/20 bg-background/60 hover:border-teal-400/50 hover:bg-teal-500/10"
                            }`}
                          >
                            {note}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="mb-1.5 block text-xs font-semibold text-muted-foreground">
                      Loại hợp âm (Quality)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {ALL_QUALITIES.map((q) => {
                        const isSelected = selectedBar.quality === q;
                        return (
                          <button
                            key={q}
                            type="button"
                            onClick={() => updateSelectedBar({ quality: q })}
                            style={
                              isSelected
                                ? {
                                    background: `linear-gradient(125deg, ${activeAurora.primary}, ${activeAurora.secondary})`,
                                  }
                                : undefined
                            }
                            className={`rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
                              isSelected
                                ? "text-slate-950 shadow"
                                : "border border-teal-500/20 bg-background/60 hover:border-teal-400/50 hover:bg-teal-500/10"
                            }`}
                          >
                            {NOTE_NAMES[selectedBar.root]}
                            {QUALITY_LABELS[q] || "maj"}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="mb-1 block font-semibold text-muted-foreground">
                        Đảo thế (Inversion)
                      </span>
                      <div className="grid grid-cols-3 gap-1">
                        {([0, 1, 2] as const).map((inv) => {
                          const isSelected = selectedBar.inversion === inv;
                          return (
                            <button
                              key={inv}
                              type="button"
                              onClick={() => updateSelectedBar({ inversion: inv })}
                              style={
                                isSelected
                                  ? {
                                      background: `linear-gradient(125deg, ${activeAurora.primary}, ${activeAurora.secondary})`,
                                    }
                                  : undefined
                              }
                              className={`rounded-xl py-1.5 font-bold transition ${
                                isSelected
                                  ? "text-slate-950 shadow"
                                  : "border border-teal-500/20 bg-background/60 hover:bg-teal-500/10"
                              }`}
                            >
                              {inv === 0 ? "Gốc" : `Đảo ${inv}`}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div>
                      <span className="mb-1 block font-semibold text-muted-foreground">
                        Quãng 8 (Octave)
                      </span>
                      <div className="grid grid-cols-3 gap-1">
                        {[3, 4, 5].map((oct) => {
                          const isSelected = selectedBar.octave === oct;
                          return (
                            <button
                              key={oct}
                              type="button"
                              onClick={() => updateSelectedBar({ octave: oct })}
                              style={
                                isSelected
                                  ? {
                                      background: `linear-gradient(125deg, ${activeAurora.primary}, ${activeAurora.secondary})`,
                                    }
                                  : undefined
                              }
                              className={`rounded-xl py-1.5 font-bold transition ${
                                isSelected
                                  ? "text-slate-950 shadow"
                                  : "border border-teal-500/20 bg-background/60 hover:bg-teal-500/10"
                              }`}
                            >
                              Oct {flNotation ? oct + 1 : oct}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right: Ethereal 3D Floating FL Studio Piano Roll & Realistic Aurora Keyboard */}
                <div className="aurora-piano-stage flex flex-col justify-between p-4 text-white lg:col-span-7">
                  <span className="aurora-float-glyph g1" aria-hidden="true">♪</span>
                  <span className="aurora-float-glyph g2" aria-hidden="true">♫</span>

                  <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Layers className="h-4 w-4" style={{ color: activeAurora.primary }} aria-hidden="true" />
                      <strong className="text-sm">FL Studio Aurora Piano Roll</strong>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setTypingPiano((v) => !v);
                          toast.info(
                            !typingPiano
                              ? "Đã bật đánh đàn bằng bàn phím: dùng phím A W S E D F T G Y H U J K!"
                              : "Đã tắt đánh đàn bằng bàn phím.",
                          );
                        }}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                          typingPiano
                            ? "border-teal-300 bg-teal-400/25 text-teal-200"
                            : "border-white/20 bg-white/10 text-sky-100/80 hover:bg-white/20"
                        }`}
                      >
                        <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
                        {typingPiano ? "Phím A-K: BẬT" : "Đánh phím A-K"}
                      </button>
                      <span className="font-mono text-xs" style={{ color: activeAurora.primary }}>
                        {getChordMidiNotes(selectedBar)
                          .map((m) => formatMidiNoteName(m, flNotation))
                          .join(" · ")}
                      </span>
                    </div>
                  </div>

                  {/* Animated FL Studio Note Grid with Live Laser Playhead */}
                  <div className="relative z-10 mt-3 overflow-x-auto rounded-2xl border border-white/15 bg-slate-950/75 p-3 backdrop-blur">
                    <div
                      className="relative space-y-1.5"
                      style={{ "--bar-duration": `${((60 / bpm) * 4).toFixed(2)}s` } as React.CSSProperties}
                    >
                      {isPlayingChords ? <div className="fl-playhead-beam" aria-hidden="true" /> : null}
                      {getChordMidiNotes(selectedBar)
                        .slice()
                        .reverse()
                        .map((midi) => (
                          <div key={midi} className="flex items-center gap-2">
                            <span className="w-11 shrink-0 rounded-lg bg-white/10 px-1.5 py-1 text-center font-mono text-[11px] font-bold text-sky-100">
                              {formatMidiNoteName(midi, flNotation)}
                            </span>
                            <div className="relative h-6 flex-1 rounded-lg bg-slate-900/90">
                              <div
                                className="absolute inset-y-0.5 left-1 right-1 flex items-center rounded-md border border-white/50 px-2 font-mono text-[10px] font-extrabold text-slate-950 shadow-md"
                                style={{
                                  background: `linear-gradient(90deg, ${activeAurora.primary}, ${activeAurora.secondary})`,
                                  boxShadow: `0 0 18px ${activeAurora.primary}66`,
                                }}
                              >
                                {formatMidiNoteName(midi, flNotation)} · {PATTERN_LABELS[pattern].split(" ")[0]}
                              </div>
                            </div>
                          </div>
                        ))}
                      {includeBass ? (
                        <div className="flex items-center gap-2 pt-1">
                          <span className="w-11 shrink-0 rounded-lg bg-cyan-500/20 px-1.5 py-1 text-center font-mono text-[11px] font-bold text-cyan-200">
                            {formatMidiNoteName(Math.max(28, getChordMidiNotes(selectedBar)[0] - 12), flNotation)}
                          </span>
                          <div className="relative h-6 flex-1 rounded-lg bg-slate-900/90">
                            <div className="absolute inset-y-0.5 left-1 right-1 flex items-center rounded-md border border-cyan-200/60 bg-gradient-to-r from-cyan-400 to-sky-400 px-2 font-mono text-[10px] font-extrabold text-slate-950 shadow-md shadow-cyan-400/35">
                              BASS ROOT ({formatMidiNoteName(Math.max(28, getChordMidiNotes(selectedBar)[0] - 12), flNotation)})
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {/* Realistic Overlapping 3D Aurora Piano with Rising Light Beams */}
                  <div className="aurora-keyboard-shell relative z-10 mt-2">
                    <div className="aurora-keyboard-track">
                      {whiteKeys.map((midi) => {
                        const isPressed = activeMidiSet.has(midi);
                        const isSpark = sparkPulse?.midi === midi;
                        return (
                          <button
                            key={midi}
                            type="button"
                            title={formatMidiNoteName(midi, flNotation)}
                            onClick={() => triggerPianoKey(midi)}
                            className={`piano-white-key ${isPressed ? "is-pressed" : ""}`}
                          >
                            {isPressed ? <span className="piano-key-beam" aria-hidden="true" /> : null}
                            {isSpark ? (
                              <span key={sparkPulse.seq} className="piano-spark-orb" aria-hidden="true">
                                ♪
                              </span>
                            ) : null}
                            {isPressed || midi % 12 === 0 ? formatMidiNoteName(midi, flNotation) : ""}
                          </button>
                        );
                      })}
                      {blackKeys.map(({ midi, leftPct }) => {
                        const isPressed = activeMidiSet.has(midi);
                        const isSpark = sparkPulse?.midi === midi;
                        return (
                          <button
                            key={midi}
                            type="button"
                            title={formatMidiNoteName(midi, flNotation)}
                            style={{ left: `${leftPct}%` }}
                            onClick={() => triggerPianoKey(midi)}
                            className={`piano-black-key ${isPressed ? "is-pressed" : ""}`}
                          >
                            {isPressed ? <span className="piano-key-beam" aria-hidden="true" /> : null}
                            {isSpark ? (
                              <span key={sparkPulse.seq} className="piano-spark-orb" aria-hidden="true">
                                ✦
                              </span>
                            ) : null}
                            {isPressed ? NOTE_NAMES[midi % 12] : ""}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <p className="relative z-10 mt-2.5 text-[11px] text-sky-200/75">
                    Bấm trực tiếp phím đàn (hoặc bật <strong>Đánh phím A-K</strong>) để nghe nốt &
                    xem tia cực quang bay lên — bấm <strong>Xuất MIDI (.mid)</strong> kéo thẳng vào FL Studio.
                  </p>
                </div>
              </div>
            ) : null}
          </section>

          {/* Reference Link Player (YouTube / Spotify / SoundCloud) side-by-side with Chord Builder */}
          <section className="aurora-glass-panel p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-base font-bold">
                  <Link2 className="h-5 w-5" style={{ color: activeAurora.primary }} aria-hidden="true" />
                  Nghe mẫu từ YouTube / Spotify / SoundCloud để bắt nhịp & vẽ hợp âm song song
                </h2>
                <p className="text-xs text-muted-foreground">
                  Dán link bài hát tham chiếu (trình phát chính thức hợp pháp) rồi bấm{" "}
                  <strong>Gõ nhịp BPM</strong> và vẽ vòng hợp âm ngay bên trên để xuất sang FL Studio.
                </p>
              </div>
            </div>
            <form onSubmit={handleOpenReferenceLink} className="mt-3 flex flex-wrap gap-2">
              <Input
                value={refLinkInput}
                onChange={(e) => setRefLinkInput(e.target.value)}
                placeholder="Dán link YouTube, Spotify hoặc SoundCloud (https://...)"
                className="min-w-0 flex-1 basis-64"
              />
              <Button
                type="submit"
                className="text-slate-950 hover:brightness-105"
                style={{
                  background: `linear-gradient(120deg, ${activeAurora.primary}, ${activeAurora.secondary})`,
                }}
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                Mở phát tham chiếu
              </Button>
            </form>
            {refLinkError ? <p className="mt-2 text-xs text-destructive">{refLinkError}</p> : null}
            {refEmbed ? (
              <div className="mt-4 space-y-2">
                <iframe
                  key={refEmbed.src}
                  title={`Trình phát tham chiếu ${refEmbed.provider}`}
                  src={refEmbed.src}
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  className={`w-full rounded-2xl border-0 ${refEmbed.provider === "YouTube" ? "aspect-video max-h-[340px]" : "h-[152px]"}`}
                />
                <Button type="button" variant="ghost" size="sm" onClick={() => setRefEmbed(null)}>
                  Đóng trình phát tham chiếu
                </Button>
              </div>
            ) : null}
          </section>
        </div>
      )}

      {/* =====================================================================
          TAB 2: VOCAL REMOVER / BEAT SPLITTER & LOCAL VIDEO → WAV EXTRACTOR
         ===================================================================== */}
      {activeTab === "vocal" && (
        <div className="space-y-5">
          <section className="aurora-glass-panel p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-2xl space-y-1.5">
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <Sliders className="h-5 w-5" style={{ color: activeAurora.primary }} aria-hidden="true" />
                  Tách Vocal / Beat từ Video MP4/WEBM hoặc Nhạc MP3/WAV
                </h2>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Nghe riêng giọng hát, so sánh với nhạc nền rồi xuất WAV 32-bit float hoặc 16-bit.
                  Tệp được xử lý trên máy của bạn.
                </p>
              </div>
              <Button
                type="button"
                className="text-slate-950 shadow-lg hover:brightness-105"
                style={{
                  background: `linear-gradient(120deg, ${activeAurora.primary}, ${activeAurora.secondary})`,
                }}
                disabled={busy}
                onClick={() => vocalFileInputRef.current?.click()}
              >
                <FileAudio className="h-4 w-4" aria-hidden="true" />
                <span>Chọn nhạc hoặc video</span>
              </Button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div className="inline-flex flex-wrap rounded-xl border border-white/15 bg-black/10 p-1" role="group" aria-label="Phương pháp tách">
                {(["uvr", "demucs", "fast"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    disabled={busy}
                    aria-pressed={mode === option}
                    className={`flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition sm:px-3 sm:text-sm ${mode === option ? "bg-teal-300 text-slate-950 shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                    onClick={() => {
                      if (mode === option) return;
                      setMode(option);
                      selectSource(sourceBuffer, sourceFileName);
                    }}
                  >
                    {option === "uvr" ? <><Sparkles className="h-4 w-4" />UVR</> : option === "demucs" ? "HTDemucs" : "Tách nhanh"}
                  </button>
                ))}
              </div>
              <p className="min-w-0 flex-1 basis-64 text-xs leading-relaxed text-muted-foreground">
                {mode === "uvr"
                  ? "UVR Voc_FT chuyên tách giọng hát. Lần đầu tải 67 MB. Ưu tiên WebGPU, có thể chạy chậm khi dùng CPU."
                  : mode === "demucs"
                    ? "Thử HTDemucs nếu UVR bỏ sót giọng nhỏ hoặc giọng bè. Lần đầu tải 180 MB, xử lý bằng CPU."
                    : "Lọc âm ở giữa hai kênh stereo. Nhanh, không tải mô hình, dễ lẫn nhạc cụ và kém hiệu quả với tệp mono."}
              </p>
            </div>
            {mode === "uvr" && (
              <label className="mt-3 flex items-center gap-2 text-sm">
                <input type="checkbox" className="h-4 w-4 accent-teal-500" disabled={busy} checked={denoise}
                  onChange={(event) => {
                    setDenoise(event.target.checked);
                    selectSource(sourceBuffer, sourceFileName);
                  }} />
                <span><strong>Khử nhiễu hai lượt</strong> · Đảo pha để giảm tạp âm, mất thêm thời gian xử lý.</span>
              </label>
            )}

            {/* Direct Legal Audio URL Input (for user-owned / royalty-free direct file URLs) */}
            <form onSubmit={(e) => void handleLoadDirectAudioUrl(e)} className="mt-4 flex flex-wrap gap-2">
              <Input
                value={directUrlInput}
                onChange={(e) => setDirectUrlInput(e.target.value)}
                placeholder="Hoặc dán URL tệp nhạc/video trực tiếp hợp pháp (https://.../baihat.mp3 hoặc .mp4)"
                className="min-w-0 flex-1 basis-72"
              />
              <Button type="submit" variant="outline" size="sm" disabled={busy}>
                <Link2 className="h-4 w-4" aria-hidden="true" />
                {loadingDirectUrl ? "Đang tải..." : "Nạp từ URL tệp"}
              </Button>
            </form>

            {progress ? (
              <div className="mt-5 flex items-center gap-4 rounded-2xl border border-teal-500/30 bg-teal-500/5 p-5">
                <div className="min-w-0 flex-1 text-sm" role="status">
                  <p className="truncate font-semibold">{sourceFileName}</p>
                  <p>{progress.label}{progress.percent !== null && ` · ${progress.percent}%`}</p>
                  {mode !== "fast" && <p className="mt-1 text-xs text-muted-foreground">Giữ trang này mở đến khi hoàn tất. Mỗi đoạn có thể mất vài phút tùy máy.</p>}
                  <progress className="mt-2 h-1.5 w-full accent-teal-400" aria-label={progress.label} max={100} value={progress.percent ?? undefined} />
                </div>
                {jobRef.current && (
                  <Button type="button" size="sm" variant="outline" onClick={() => jobRef.current?.abort()}>Hủy</Button>
                )}
              </div>
            ) : !sourceBuffer ? (
              <div
                role="button"
                tabIndex={0}
                onClick={() => vocalFileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") vocalFileInputRef.current?.click();
                }}
                className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-violet-500/30 bg-muted/20 px-6 py-12 text-center transition hover:border-violet-500/60 hover:bg-violet-500/5"
              >
                <Radio className="h-10 w-10 text-violet-500" aria-hidden="true" />
                <p className="mt-3 text-sm font-bold">
                  Bấm vào đây để chọn bài hát (.mp3 / .wav) hoặc video cục bộ (.mp4 / .webm)
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Xử lý 100% trên máy bạn (tối đa 60 MB) · Không gửi nhạc ra máy chủ ngoài
                </p>
              </div>
            ) : !stems ? (
              <div className="mt-5 space-y-3 rounded-2xl border p-4">
                <p className="break-all text-sm font-semibold">{sourceFileName} · {formatSec(sourceBuffer.duration)}</p>
                {splitError && <p role="alert" className="text-sm text-red-500">{splitError}</p>}
                <div className="flex flex-wrap gap-2">
                  <Button type="button" disabled={busy} onClick={() => void separateSource(sourceBuffer)}>
                    {mode === "fast" ? "Tách nhanh tệp này" : "Tách bằng AI"}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => handleDownloadStem("original")}>Trích âm thanh gốc (.wav)</Button>
                </div>
              </div>
            ) : (
              <div className="mt-6 space-y-5 rounded-2xl border border-violet-500/20 bg-slate-950 p-5 text-white">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-emerald-400">
                      {mode === "uvr" ? (denoise ? "UVR · Hai lượt" : "UVR · Voc_FT") : mode === "demucs" ? "HTDemucs" : "Mid-Side"} · Đã tách Vocal và Beat
                    </p>
                    <h3 className="break-all text-base font-bold">{sourceFileName}</h3>
                    <p className="text-xs text-slate-400">
                      Thời lượng: {formatSec(sourceBuffer.duration)} · {sourceBuffer.sampleRate} Hz · {sourceBuffer.numberOfChannels === 1 ? "Mono" : "Stereo"}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="border-white/20 bg-white/10 text-white hover:bg-white/20"
                      onClick={() => { stopStemPlayback(); runChordAnalysisOnBuffer(sourceBuffer, sourceFileName); }}
                    >
                      <Music2 className="h-4 w-4" aria-hidden="true" />
                      Dò hợp âm bài này →
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-slate-300 hover:bg-white/10 hover:text-white"
                      onClick={() => {
                        stopStemPlayback();
                        setSourceBuffer(null);
                        setStems(null);
                        setSourceFileName("");
                      }}
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      Chọn bài khác
                    </Button>
                  </div>
                </div>

                {/* Waveform + Seek */}
                <div className="space-y-2">
                  <StemWaveforms stems={stems} time={stemCurrentTime} beatGain={beatGain} vocalGain={vocalGain}
                    onSeek={(targetSec) => {
                      setStemCurrentTime(targetSec);
                      setStemOffset(targetSec);
                      if (isPlayingStem) startStemPlayback(targetSec);
                    }}
                  />
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>{formatSec(stemCurrentTime)}</span>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="gradient"
                        onClick={() => {
                          if (isPlayingStem) {
                            setStemOffset(stemCurrentTime);
                            stopStemPlayback();
                          } else {
                            startStemPlayback(stemOffset);
                          }
                        }}
                      >
                        {isPlayingStem ? (
                          <>
                            <Pause className="h-4 w-4" aria-hidden="true" />
                            Tạm dừng
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4" aria-hidden="true" />
                            {beatGain === 0 ? "Nghe Vocal" : vocalGain === 0 ? "Nghe Beat" : "Nghe bản trộn"}
                          </>
                        )}
                      </Button>
                    </div>
                    <span>{formatSec(sourceBuffer.duration)}</span>
                  </div>
                </div>

                {/* Dual-Stem Sliders (inspired by vocalremover.org) */}
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-3.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="flex items-center gap-1.5 text-violet-300">
                        <Mic className="h-4 w-4" aria-hidden="true" />
                        Vocal (Giọng hát)
                      </span>
                      <span>{vocalGain}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={150}
                      value={vocalGain}
                      onChange={(e) => setVocalGain(Number(e.target.value))}
                      aria-label="Âm lượng Vocal"
                      className="mt-2.5 w-full accent-violet-400"
                    />
                  </div>

                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="flex items-center gap-1.5 text-emerald-300">
                        <Volume2 className="h-4 w-4" aria-hidden="true" />
                        Beat / Nhạc nền
                      </span>
                      <span>{beatGain}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={150}
                      value={beatGain}
                      onChange={(e) => setBeatGain(Number(e.target.value))}
                      aria-label="Âm lượng Beat"
                      className="mt-2.5 w-full accent-emerald-400"
                    />
                  </div>

                  <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-cyan-300">Tốc độ / Pitch</span>
                      <span>{playbackRate.toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min={0.75}
                      max={1.25}
                      step={0.05}
                      value={playbackRate}
                      onChange={(e) => setPlaybackRate(Number(e.target.value))}
                      aria-label="Tốc độ và cao độ"
                      className="mt-2.5 w-full accent-cyan-400"
                    />
                  </div>
                </div>

                {/* Quick Mix Presets + Real WAV Downloads */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <div className="flex flex-wrap gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setVocalGain(0);
                        setBeatGain(100);
                      }}
                      className="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 font-semibold hover:bg-white/20"
                    >
                      Chỉ nghe Beat
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVocalGain(100);
                        setBeatGain(0);
                      }}
                      className="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 font-semibold hover:bg-white/20"
                    >
                      Chỉ nghe Vocal
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVocalGain(100);
                        setBeatGain(100);
                        setPlaybackRate(1.0);
                      }}
                      className="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 font-semibold hover:bg-white/20"
                    >
                      Nghe cả hai
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select value={wavBits} aria-label="Định dạng WAV" className="h-9 rounded-lg border border-white/20 bg-slate-900 px-2 text-sm text-white"
                      onChange={(event) => setWavBits(event.target.value === "32" ? 32 : 16)}>
                      <option value="32">WAV 32-bit float</option>
                      <option value="16">WAV 16-bit PCM</option>
                    </select>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                      onClick={() => handleDownloadStem("beat")}
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      Tải Beat (.wav)
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      className="bg-violet-300 text-slate-950 hover:bg-violet-200"
                      onClick={() => handleDownloadStem("vocal")}
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      Tải Vocal (.wav)
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                      onClick={() => handleDownloadStem("original")}
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      Trích âm thanh gốc (.wav)
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Honest Technical & Copyright Notice */}
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              <div className="rounded-2xl border bg-muted/30 p-4 text-xs leading-relaxed text-muted-foreground">
                <p className="flex items-center gap-1.5 font-semibold text-foreground">
                  <Info className="h-4 w-4 text-primary" aria-hidden="true" />
                  Lưu ý kỹ thuật tách Vocal cục bộ
                </p>
                <p className="mt-1">
                  Giọng bè, tiếng vang và nhạc cụ có thể còn lẫn vào giọng chính. Dùng tệp gốc chất
                  lượng cao để có kết quả tốt hơn. Thanh trượt chỉ thay đổi phần nghe thử.
                </p>
                <a
                  href="https://vocalremover.org/vi/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                >
                  Mở VocalRemover.org (AI tách stem ngoài)
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="rounded-2xl border bg-muted/30 p-4 text-xs leading-relaxed text-muted-foreground">
                <p className="flex items-center gap-1.5 font-semibold text-foreground">
                  <Info className="h-4 w-4 text-amber-500" aria-hidden="true" />
                  Bản quyền & An toàn người dùng
                </p>
                <p className="mt-1">
                  saigondualuoi <strong>không nhúng công cụ tải lậu YouTube / y2mate</strong> để tránh
                  vi phạm bản quyền và quảng cáo/mã độc bên thứ ba. Bạn hãy tải lên tệp nhạc hoặc video
                  cục bộ (<code>.mp4</code>, <code>.webm</code>, <code>.mp3</code>, <code>.wav</code>)
                  thuộc quyền sở hữu hợp pháp của bạn để trích xuất âm thanh <code>.wav</code> và phân
                  tích hợp âm.
                </p>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
