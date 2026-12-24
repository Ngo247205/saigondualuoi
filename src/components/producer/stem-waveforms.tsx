import * as React from "react";
import type { SplitAudioStems } from "@/lib/producer-music";

const columns = 460;

function peaks(buffer: AudioBuffer) {
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, ch) => buffer.getChannelData(ch));
  const values = new Float32Array(columns);
  for (const samples of channels) {
    for (let x = 0; x < columns; x++) {
      const end = Math.floor((x + 1) * samples.length / columns);
      let peak = values[x];
      for (let i = Math.floor(x * samples.length / columns); i < end; i++) {
        peak = Math.max(peak, Math.abs(samples[i]));
      }
      values[x] = peak;
    }
  }
  return values;
}

function waveform(data: Float32Array, scale: number) {
  return Array.from(data, (value, x) => {
    const h = Math.max(0.6, value * scale);
    return `M${2 * x + 1} ${(42 - h).toFixed(1)}v${(2 * h).toFixed(1)}`;
  }).join("");
}

export function StemWaveforms({ stems, time, onSeek, vocalGain, beatGain }: {
  stems: SplitAudioStems;
  time: number;
  onSeek: (seconds: number) => void;
  vocalGain: number;
  beatGain: number;
}) {
  const paths = React.useMemo(() => {
    const vocal = peaks(stems.vocal);
    const beat = peaks(stems.instrumental);
    const scale = 40 / Math.max(0.001, ...vocal, ...beat);
    return [waveform(vocal, scale), waveform(beat, scale)];
  }, [stems]);
  const duration = stems.vocal.duration;
  const played = Math.min(100, time / duration * 100);
  return (
    <div className="relative overflow-hidden rounded-xl bg-[#0f172a] ring-1 ring-white/10 focus-within:ring-2 focus-within:ring-teal-300">
      {paths.map((path, i) => (
        <div key={i} className={i ? "border-t border-white/10 text-emerald-300" : "text-violet-300"}>
          <div className="flex justify-between px-3 pt-2 text-xs font-semibold">
            <span>{i ? "Beat" : "Vocal"}</span>
            <span>{(i ? beatGain : vocalGain) === 0 ? "Đã tắt" : `${i ? beatGain : vocalGain}%`}</span>
          </div>
          <svg viewBox="0 0 920 84" className="h-16 w-full" preserveAspectRatio="none" aria-hidden="true">
            <path d={path} stroke="currentColor" strokeWidth="1.45" />
          </svg>
        </div>
      ))}
      <div className="pointer-events-none absolute inset-y-0 right-0 border-l-2 border-white bg-slate-950/30" style={{ left: `${played}%` }} />
      <input type="range" min={0} max={duration} step={0.01} value={time}
        onChange={(e) => onSeek(Number(e.target.value))}
        aria-label="Tua cả hai bản âm thanh" aria-valuetext={`${time.toFixed(1)} giây`}
        className="absolute inset-0 h-full w-full cursor-crosshair opacity-0" />
    </div>
  );
}
