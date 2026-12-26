import { US_PER_SECOND, type MediaAsset } from "./schema";

interface SampleSceneBlueprint {
  id: string;
  name: string;
  title: string;
  subtitle: string;
  palette: [string, string, string];
  shape: "grid" | "cards" | "code" | "radar" | "waves";
}

const SAMPLE_BLUEPRINTS: SampleSceneBlueprint[] = [
  {
    id: "sample_scene_1",
    name: "Canh-01-Gioi-thieu.png",
    title: "SAIGONDUALUOI",
    subtitle: "Học bằng cách làm · Thực hành thật",
    palette: ["#061326", "#0891b2", "#22d3ee"],
    shape: "grid",
  },
  {
    id: "sample_scene_2",
    name: "Canh-02-Bo-cuc-CSS.png",
    title: "Bố cục Responsive",
    subtitle: "360px · 768px · 1366px không tràn ngang",
    palette: ["#0b1b2b", "#2563eb", "#38bdf8"],
    shape: "cards",
  },
  {
    id: "sample_scene_3",
    name: "Canh-03-Kiem-thu-Code.png",
    title: "Kiểm chứng ca biên",
    subtitle: "isSafeInteger && >= 0 · 0 lỗi ẩn",
    palette: ["#101828", "#0d9488", "#2dd4bf"],
    shape: "code",
  },
  {
    id: "sample_scene_4",
    name: "Canh-04-Bao-mat-SOC.png",
    title: "Giám sát & Phục hồi",
    subtitle: "Đối chiếu Trace ID · p95 < 150ms",
    palette: ["#0f172a", "#4f46e5", "#818cf8"],
    shape: "radar",
  },
  {
    id: "sample_scene_5",
    name: "Canh-05-Tong-ket-CTA.png",
    title: "Xuất video MP4 thật",
    subtitle: "100% chạy cục bộ trên trình duyệt",
    palette: ["#042f2e", "#059669", "#34d399"],
    shape: "waves",
  },
];

function renderScenePng(
  bp: SampleSceneBlueprint,
  width = 720,
  height = 1280,
): Promise<{ blob: Blob; thumbnail: string }> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      reject(new Error("Canvas 2D không khả dụng."));
      return;
    }

    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, bp.palette[0]);
    grad.addColorStop(0.65, bp.palette[1]);
    grad.addColorStop(1, bp.palette[0]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle blueprint grid
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= width; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y <= height; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Distinct vector motif per sample scene
    ctx.save();
    ctx.strokeStyle = bp.palette[2];
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 4;
    if (bp.shape === "grid") {
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(88 + i * 190, 390, 160, 220);
        ctx.strokeRect(88 + i * 190, 390, 160, 220);
      }
    } else if (bp.shape === "cards") {
      ctx.fillRect(90, 360, 540, 150);
      ctx.strokeRect(90, 360, 540, 150);
      ctx.fillRect(90, 540, 255, 190);
      ctx.strokeRect(90, 540, 255, 190);
      ctx.fillRect(375, 540, 255, 190);
      ctx.strokeRect(375, 540, 255, 190);
    } else if (bp.shape === "code") {
      ctx.fillStyle = "rgba(2, 6, 23, 0.72)";
      ctx.fillRect(72, 370, 576, 330);
      ctx.strokeRect(72, 370, 576, 330);
      ctx.fillStyle = bp.palette[2];
      ctx.font = "bold 28px Consolas, monospace";
      ctx.fillText("function verify(x) {", 108, 445);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillText("  if (!Number.isSafeInteger(x))", 108, 500);
      ctx.fillText("    return null;", 108, 550);
      ctx.fillStyle = "#34d399";
      ctx.fillText("  return Math.max(0, x);", 108, 605);
      ctx.fillStyle = bp.palette[2];
      ctx.fillText("}", 108, 655);
    } else if (bp.shape === "radar") {
      for (const r of [70, 130, 190]) {
        ctx.beginPath();
        ctx.arc(width / 2, 530, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(width / 2, 530);
      ctx.lineTo(width / 2 + 135, 420);
      ctx.stroke();
    } else {
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        for (let x = 60; x <= width - 60; x += 20) {
          const y = 510 + Math.sin(x * 0.015 + i * 0.7) * (40 + i * 12);
          if (x === 60) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
    ctx.restore();

    // Central title typography
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.font = "800 56px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(bp.title, width / 2, 850);
    ctx.fillStyle = "rgba(241, 245, 249, 0.9)";
    ctx.font = "600 30px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(bp.subtitle, width / 2, 912);

    // Generate compact thumbnail
    const thumbCanvas = document.createElement("canvas");
    thumbCanvas.width = 90;
    thumbCanvas.height = 160;
    const tCtx = thumbCanvas.getContext("2d");
    tCtx?.drawImage(canvas, 0, 0, 90, 160);
    const thumbnail = thumbCanvas.toDataURL("image/jpeg", 0.72);

    canvas.toBlob((blob) => {
      if (!blob) reject(new Error("Không tạo được ảnh mẫu."));
      else resolve({ blob, thumbnail });
    }, "image/png");
  });
}

/**
 * Generates a gentle, copyright-free 16-second stereo PCM WAV track locally
 * (soft pentatonic synth pulses with gentle attack/release).
 */
export function generateSampleAudioWav(durationSec = 16, sampleRate = 48000): {
  blob: Blob;
  waveform: number[];
  durationUs: number;
} {
  const numChannels = 2;
  const totalSamples = Math.floor(durationSec * sampleRate);
  const bytesPerSample = 2;
  const dataBytes = totalSamples * numChannels * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * bytesPerSample, true);
  view.setUint16(32, numChannels * bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataBytes, true);

  // Pentatonic C-major gentle arpeggio frequencies (Hz)
  const notes = [261.63, 329.63, 392.0, 440.0, 523.25, 392.0, 329.63, 293.66];
  const barBuckets = 64;
  const peaks = new Array<number>(barBuckets).fill(0);

  let offset = 44;
  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const beatIndex = Math.floor(t * 2); // 120 BPM eighth-feel
    const beatPhase = (t * 2) % 1;
    const freq = notes[beatIndex % notes.length];
    const env = Math.exp(-beatPhase * 4.2) * Math.min(1, beatPhase * 40);
    const pad = 0.08 * Math.sin(2 * Math.PI * 130.81 * t);
    const melody = 0.22 * env * Math.sin(2 * Math.PI * freq * t);
    const stereoDetune = 0.22 * env * Math.sin(2 * Math.PI * (freq * 1.002) * t);

    const left = Math.max(-0.95, Math.min(0.95, pad + melody));
    const right = Math.max(-0.95, Math.min(0.95, pad + stereoDetune));

    const bucket = Math.min(barBuckets - 1, Math.floor((i / totalSamples) * barBuckets));
    const peak = Math.max(Math.abs(left), Math.abs(right));
    if (peak > peaks[bucket]) peaks[bucket] = Number(peak.toFixed(3));

    view.setInt16(offset, Math.round(left * 32767), true);
    view.setInt16(offset + 2, Math.round(right * 32767), true);
    offset += 4;
  }

  return {
    blob: new Blob([buffer], { type: "audio/wav" }),
    waveform: peaks,
    durationUs: Math.round(durationSec * US_PER_SECOND),
  };
}

export async function generateSampleBundle(): Promise<{
  visualAssets: MediaAsset[];
  audioAsset: MediaAsset;
  blobs: Map<string, Blob>;
}> {
  const blobs = new Map<string, Blob>();
  const visualAssets: MediaAsset[] = [];

  for (const bp of SAMPLE_BLUEPRINTS) {
    const { blob, thumbnail } = await renderScenePng(bp);
    blobs.set(bp.id, blob);
    visualAssets.push({
      id: bp.id,
      name: bp.name,
      kind: "image",
      mimeType: "image/png",
      sizeBytes: blob.size,
      width: 720,
      height: 1280,
      rotation: 0,
      hasAudio: false,
      codec: "png",
      thumbnails: [thumbnail],
      waveform: [],
      missing: false,
      isSample: true,
      sampleSceneId: bp.id,
    });
  }

  const audioId = "sample_audio_bg";
  const wav = generateSampleAudioWav(16, 48000);
  blobs.set(audioId, wav.blob);
  const audioAsset: MediaAsset = {
    id: audioId,
    name: "Nhac-nen-mau-16s.wav",
    kind: "audio",
    mimeType: "audio/wav",
    sizeBytes: wav.blob.size,
    durationUs: wav.durationUs,
    hasAudio: true,
    sampleRate: 48000,
    channels: 2,
    codec: "pcm-s16le",
    thumbnails: [],
    waveform: wav.waveform,
    missing: false,
    isSample: true,
    sampleSceneId: audioId,
  };

  return { visualAssets, audioAsset, blobs };
}
