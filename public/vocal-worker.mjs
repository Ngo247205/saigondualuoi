let ort;
import { CONSTANTS } from "./vendor/demucs/constants.js";
import { prepareModelInput, standaloneIspec } from "./vendor/demucs/processor.js";

const MODEL = "https://huggingface.co/timcsy/demucs-web-onnx/resolve/92e33df61cfc9eb820272aaa62d2ef6dcf4d950d/htdemucs_embedded.onnx";
const SIZE = 180534758;
const SHA256 = "e5e425c17683f163a472462eb5f5a4ffcd11c31858d57fbd0833b012d8b88077";
const { TRAINING_SAMPLES: frames, MODEL_SPEC_BINS: bins, MODEL_SPEC_FRAMES: steps } = CONSTANTS;
const stride = Math.floor(frames * (1 - CONSTANTS.SEGMENT_OVERLAP));
const progress = (label, percent) => self.postMessage({ label, percent });

async function loadWeights({ url: MODEL, size: SIZE, hash: SHA256 }) {
  const cache = await self.caches?.open("producer-demucs-v1").catch(() => null);
  const cached = await cache?.match(MODEL).catch(() => null);
  const response = cached || await fetch(MODEL, { credentials: "omit", referrerPolicy: "no-referrer" });
  if (!response.ok || !response.body) throw Error("model unavailable");
  const reader = response.body.getReader();
  const weights = new Uint8Array(SIZE);
  let bytes = 0;
  let last = -1;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    weights.set(value, bytes);
    bytes += value.length;
    const percent = Math.floor(100 * bytes / SIZE);
    if (percent !== last) {
      progress(cached ? "Đang đọc mô hình AI đã lưu" : `Đang tải mô hình AI · ${Math.round(SIZE / 1e6)} MB`, percent);
      last = percent;
    }
  }
  const digest = await crypto.subtle.digest("SHA-256", weights);
  const hex = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
  if (bytes !== SIZE || hex !== SHA256) {
    await cache?.delete(MODEL).catch(() => {});
    throw Error("invalid model");
  }
  if (!cached && cache) {
    progress("Đang lưu mô hình AI cho lần sau", null);
    await cache.put(MODEL, new Response(weights)).catch(() => {});
  }
  return weights;
}

// HTDemucs returns waveform and complex spectral estimates. Reconstruct only
// the vocal track, keeping temporary storage independent of song duration.
async function predict(session, left, right) {
  const { waveform, magSpec } = prepareModelInput(left, right);
  const results = await session.run({
    [session.inputNames[0]]: new ort.Tensor("float32", waveform, [1, 2, frames]),
    [session.inputNames[1]]: new ort.Tensor("float32", magSpec, [1, 4, bins, steps]),
  });
  const time = Object.values(results).find(t => t.dims.length === 4).data;
  const spectrum = Object.values(results).find(t => t.dims.length === 5).data;
  const track = CONSTANTS.TRACKS.indexOf("vocals");
  const plane = bins * steps;
  const slice = n => spectrum.subarray((track * 4 + n) * plane, (track * 4 + n + 1) * plane);
  const vocal = standaloneIspec({
    leftReal: slice(0), leftImag: slice(1), rightReal: slice(2), rightImag: slice(3),
  }, frames);
  for (let i = 0; i < left.length; i++) {
    vocal.left[i] += time[track * 2 * frames + i];
    vocal.right[i] += time[(track * 2 + 1) * frames + i];
  }
  for (const tensor of Object.values(results)) tensor.dispose();
  return vocal;
}

async function separate(session, left, right) {
  const count = 1 + Math.ceil(Math.max(0, left.length - frames) / stride);
  const out = [new Float32Array(left.length), new Float32Array(left.length)];
  for (let n = 0; n < count; n++) {
    progress(`Đang tách giọng · đoạn ${n + 1}/${count}`, n ? Math.floor(n * 100 / count) : null);
    const start = n * stride;
    const end = Math.min(start + frames, left.length);
    const segment = await predict(session, left.subarray(start, end), right.subarray(start, end));
    // Linear crossfade over the 25% overlap, without fading the song edges.
    for (const [channel, samples] of [segment.left, segment.right].entries()) {
      const dst = out[channel];
      for (let i = 0; i < end - start; i++) {
        if (!Number.isFinite(samples[i])) throw Error("invalid model output");
        const w = n === 0 ? 1 : Math.min(1, i / (frames - stride));
        dst[start + i] += (samples[i] - dst[start + i]) * w;
      }
    }
  }
  self.postMessage({ channels: out }, out.map(channel => channel.buffer));
}

async function runModel(weights, mdx, gpu, left, right, denoise) {
  ort = gpu ? await import("./vendor/demucs/ort.webgpu.min.mjs") : await import("./vendor/demucs/ort.wasm.min.mjs");
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmPaths = new URL("./vendor/demucs/", self.location.href).href;
  const device = gpu ? "WebGPU" : "CPU";
  progress(`Đang khởi động ${mdx ? "UVR" : "HTDemucs"} · ${device}`, null);
  const session = await ort.InferenceSession.create(weights, {
    executionProviders: gpu ? ["webgpu", "wasm"] : ["wasm"], graphOptimizationLevel: "all",
    enableCpuMemArena: false, enableMemPattern: false,
  });
  if (!mdx) return separate(session, left, right);
  const out = await mdx.separateMDX(ort, session, [left, right], denoise,
    (label, percent) => progress(`${label} · ${device}`, percent));
  self.postMessage({ channels: out }, out.map(channel => channel.buffer));
}

self.onmessage = async ({ data: { left, right, mode, denoise } }) => {
  let error = "Không tải được mô hình AI. Kiểm tra mạng rồi thử lại hoặc chọn Tách nhanh.";
  try {
    progress("Đang chuẩn bị mô hình AI", null);
    const mdx = mode === "uvr" ? await import("./vocal-mdx.mjs") : null;
    const weights = await loadWeights(mdx?.model ?? { url: MODEL, size: SIZE, hash: SHA256 });
    error = "Máy chưa chạy được mô hình AI. Hãy đóng bớt tab hoặc chọn Tách nhanh.";
    const adapter = mdx && await navigator.gpu?.requestAdapter().catch(() => null);
    if (adapter && !adapter.info?.isFallbackAdapter && !adapter.isFallbackAdapter) {
      try {
        return await runModel(weights, mdx, true, left, right ?? left, denoise);
      } catch (cause) {
        console.warn("UVR WebGPU", cause);
        progress("Đang chuyển sang CPU", null);
      }
    }
    await runModel(weights, mdx, false, left, right ?? left, denoise);
  } catch (cause) {
    console.error("Vocal separation", cause);
    self.postMessage({ error });
  }
};
