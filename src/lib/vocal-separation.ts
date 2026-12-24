import type { SplitAudioStems } from "./producer-music";

export interface SeparationProgress {
  label: string;
  percent: number | null;
}

export async function decodeForSeparation(file: File) {
  // Decode at the model's sample rate even on 48 kHz devices.
  const decoder = new OfflineAudioContext(2, 1, 44100);
  const decoded = await decoder.decodeAudioData(await file.arrayBuffer());
  if (decoded.numberOfChannels <= 2) return decoded;
  const stereo = new OfflineAudioContext(2, decoded.length, decoded.sampleRate);
  const input = stereo.createBufferSource();
  input.buffer = decoded;
  input.connect(stereo.destination);
  input.start();
  return stereo.startRendering();
}

export async function isolateVocals(
  source: AudioBuffer,
  mode: "uvr" | "demucs",
  denoise: boolean,
  signal: AbortSignal,
  onProgress: (progress: SeparationProgress) => void,
): Promise<SplitAudioStems> {
  signal.throwIfAborted();
  const worker = new Worker("/vocal-worker.mjs", { type: "module" });
  try {
    const channels = await new Promise<Float32Array[]>((resolve, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      worker.onerror = () => reject(new Error("Không khởi động được AI. Hãy tải lại trang hoặc chọn Tách nhanh."));
      worker.onmessage = ({ data }) => {
        if (data.error) reject(new Error(data.error));
        else if (data.channels) resolve(data.channels);
        else onProgress(data);
      };
      const inputs = Array.from({ length: source.numberOfChannels }, (_, ch) => source.getChannelData(ch).slice());
      worker.postMessage({ left: inputs[0], right: inputs[1], mode, denoise }, inputs.map(input => input.buffer));
    });
    const config = { numberOfChannels: 2, length: source.length, sampleRate: source.sampleRate };
    const vocal = new AudioBuffer(config);
    const instrumental = new AudioBuffer(config);
    for (let ch = 0; ch < 2; ch++) {
      const original = source.getChannelData(ch % source.numberOfChannels);
      const beat = instrumental.getChannelData(ch);
      const voice = channels[ch];
      vocal.getChannelData(ch).set(voice);
      // Use the residual so both stems at unity reconstruct the original mix.
      for (let i = 0; i < original.length; i++) beat[i] = original[i] - voice[i];
    }
    return { vocal, instrumental };
  } finally {
    worker.terminate();
  }
}
