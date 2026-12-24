"use client";

import * as React from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

export function AuroraVisualizer({
  analyser,
  isPlaying,
  paused = false,
  primaryColor = "#2dd4bf",
  secondaryColor = "#38bdf8",
  nebulaColor = "#0ea5e9",
  bpm = 120,
  height = 220,
  children,
}: {
  analyser?: AnalyserNode | null;
  isPlaying?: boolean;
  paused?: boolean;
  primaryColor?: string;
  secondaryColor?: string;
  nebulaColor?: string;
  bpm?: number;
  height?: number;
  children?: React.ReactNode;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const colorsRef = React.useRef({ primaryColor, secondaryColor, nebulaColor, isPlaying, bpm });
  colorsRef.current = { primaryColor, secondaryColor, nebulaColor, isPlaying, bpm };

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const particles: Particle[] = Array.from({ length: 38 }, (_, idx) => ({
      x: (idx * 73) % 1000,
      y: (idx * 47) % 300,
      vx: ((idx % 7) - 3) * 0.14,
      vy: -(0.18 + (idx % 5) * 0.08),
      r: 1.2 + (idx % 4) * 0.75,
      alpha: 0.25 + (idx % 5) * 0.12,
      phase: idx * 0.6,
    }));

    const freqData = new Uint8Array(analyser ? analyser.frequencyBinCount : 64);
    let rafId = 0;
    let startTime = performance.now();

    const draw = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(300, Math.floor(rect.width));
      const h = Math.max(160, Math.floor(rect.height));
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // A queued animation frame can predate the effect on a busy main thread.
      const t = Math.max(0, now - startTime) / 1000;
      const { primaryColor: c1, secondaryColor: c2, nebulaColor: c3, isPlaying: playing, bpm: curBpm } =
        colorsRef.current;

      // Read live audio spectrum if available
      let bassEnergy = 0;
      let midEnergy = 0;
      if (analyser && playing) {
        analyser.getByteFrequencyData(freqData);
        for (let i = 0; i < 8; i += 1) bassEnergy += freqData[i] ?? 0;
        for (let i = 8; i < 28; i += 1) midEnergy += freqData[i] ?? 0;
        bassEnergy /= 8 * 255;
        midEnergy /= 20 * 255;
      } else {
        // Dreamy ambient harmonic pulse synced to BPM
        const beatRad = (t * (curBpm / 60)) * Math.PI;
        bassEnergy = 0.16 + 0.12 * Math.sin(beatRad) * Math.sin(beatRad);
        midEnergy = 0.14 + 0.08 * Math.cos(t * 0.9);
      }

      // 1. Drifting Northern-Lights Aurora Glows
      const orb1X = w * (0.28 + 0.14 * Math.sin(t * 0.32));
      const orb1Y = h * (0.36 + 0.12 * Math.cos(t * 0.45));
      const g1 = ctx.createRadialGradient(orb1X, orb1Y, 8, orb1X, orb1Y, w * 0.42);
      g1.addColorStop(0, `${c1}44`);
      g1.addColorStop(0.5, `${c3}1c`);
      g1.addColorStop(1, "transparent");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      const orb2X = w * (0.74 + 0.14 * Math.cos(t * 0.27));
      const orb2Y = h * (0.52 + 0.14 * Math.sin(t * 0.39));
      const g2 = ctx.createRadialGradient(orb2X, orb2Y, 8, orb2X, orb2Y, w * 0.44);
      g2.addColorStop(0, `${c2}40`);
      g2.addColorStop(0.55, `${c1}18`);
      g2.addColorStop(1, "transparent");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);

      // 2. Concentric Sonic Halo Rings pulsing with bass energy
      const cx = w * 0.5;
      const cy = h * 0.52;
      for (let ring = 0; ring < 3; ring += 1) {
        const pulse = ((t * 0.42 + ring * 0.33) % 1);
        const radius = (45 + pulse * Math.min(w * 0.42, 260)) * (1 + bassEnergy * 0.28);
        ctx.beginPath();
        ctx.ellipse(cx, cy, radius * 1.45, radius * 0.52, 0, 0, Math.PI * 2);
        ctx.strokeStyle = ring % 2 === 0 ? c1 : c2;
        ctx.globalAlpha = (1 - pulse) * (playing ? 0.38 : 0.2);
        ctx.lineWidth = 1.4 + bassEnergy * 1.8;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // 3. Three Layered Liquid Aurora Silk Ribbons (Audio-Reactive)
      const ribbons = [
        { amp: 20 + bassEnergy * 34, freq: 0.009, speed: 1.15, color: c1, yOff: h * 0.56, alpha: 0.55 },
        { amp: 16 + midEnergy * 32, freq: 0.013, speed: -0.88, color: c2, yOff: h * 0.62, alpha: 0.45 },
        { amp: 12 + (bassEnergy + midEnergy) * 20, freq: 0.018, speed: 1.55, color: "#f9a8d4", yOff: h * 0.67, alpha: 0.32 },
      ];

      for (const rib of ribbons) {
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 8) {
          const bin = Math.min(freqData.length - 1, Math.floor((x / w) * 42));
          const spec = playing && analyser ? (freqData[bin] / 255) * 26 : 0;
          const wave =
            Math.sin(x * rib.freq + t * rib.speed) * rib.amp +
            Math.cos(x * rib.freq * 0.55 - t * rib.speed * 0.7) * (rib.amp * 0.45) -
            spec;
          ctx.lineTo(x, rib.yOff + wave);
        }
        ctx.lineTo(w, h);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, rib.yOff - rib.amp, 0, h);
        grad.addColorStop(0, `${rib.color}55`);
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.globalAlpha = rib.alpha;
        ctx.fill();

        // Luminous glowing top edge line
        ctx.beginPath();
        for (let x = 0; x <= w; x += 8) {
          const bin = Math.min(freqData.length - 1, Math.floor((x / w) * 42));
          const spec = playing && analyser ? (freqData[bin] / 255) * 26 : 0;
          const wave =
            Math.sin(x * rib.freq + t * rib.speed) * rib.amp +
            Math.cos(x * rib.freq * 0.55 - t * rib.speed * 0.7) * (rib.amp * 0.45) -
            spec;
          if (x === 0) ctx.moveTo(x, rib.yOff + wave);
          else ctx.lineTo(x, rib.yOff + wave);
        }
        ctx.strokeStyle = rib.color;
        ctx.lineWidth = 1.8;
        ctx.globalAlpha = Math.min(1, rib.alpha + 0.35);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // 4. Floating Horizon Spectrum Equalizer Bars
      const barCount = 36;
      const barSpan = Math.min(w * 0.82, 760);
      const startX = (w - barSpan) / 2;
      const gap = barSpan / barCount;
      for (let i = 0; i < barCount; i += 1) {
        const norm = i / (barCount - 1);
        const bell = Math.sin(norm * Math.PI);
        const val =
          playing && analyser
            ? (freqData[Math.floor(norm * 38)] ?? 0) / 255
            : 0.16 + 0.16 * Math.abs(Math.sin(t * 2.1 + i * 0.45)) * bell;
        const barH = Math.max(4, val * (h * 0.32) * (0.45 + 0.55 * bell));
        const bx = startX + i * gap;
        const by = h - barH - 8;
        const barGrad = ctx.createLinearGradient(bx, by, bx, h - 8);
        barGrad.addColorStop(0, i % 2 === 0 ? c1 : c2);
        barGrad.addColorStop(1, "rgba(255,255,255,0.05)");
        ctx.fillStyle = barGrad;
        ctx.globalAlpha = playing ? 0.75 : 0.4;
        ctx.beginPath();
        ctx.roundRect(bx, by, Math.max(3, gap * 0.52), barH, 999);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 5. Rising Bioluminescent Starlight Particles
      for (const p of particles) {
        if (!reducedMotion) {
          p.x += p.vx + Math.sin(t + p.phase) * 0.15;
          p.y += p.vy * (1 + bassEnergy * 1.4);
          if (p.y < -10) {
            p.y = h + 10;
            p.x = Math.random() * w;
          }
          if (p.x < -10) p.x = w + 10;
          if (p.x > w + 10) p.x = -10;
        }
        const px = p.x % w;
        const py = p.y % h;
        const twinkle = 0.5 + 0.5 * Math.sin(t * 2.2 + p.phase);
        ctx.beginPath();
        ctx.arc(px, py, p.r * (0.85 + bassEnergy * 0.5), 0, Math.PI * 2);
        ctx.fillStyle = p.phase > 12 ? c1 : p.phase > 6 ? c2 : "#ffffff";
        ctx.globalAlpha = p.alpha * twinkle;
        ctx.fill();
      }

      ctx.restore();

      if (!reducedMotion && !paused) {
        rafId = requestAnimationFrame(draw);
      }
    };

    startTime = performance.now();
    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [analyser, paused]);

  return (
    <div
      className="aurora-stage-box relative overflow-hidden rounded-3xl border text-white"
      style={
        {
          minHeight: height,
          "--aurora-c1": primaryColor,
          "--aurora-c2": secondaryColor,
          "--aurora-c3": nebulaColor,
        } as React.CSSProperties
      }
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
