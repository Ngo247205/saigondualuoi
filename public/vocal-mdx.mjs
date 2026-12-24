// UVR-MDX-NET-Voc_FT by Anjok07 and aufr33 (Ultimate Vocal Remover).
// https://github.com/Anjok07/ultimatevocalremovergui
import initFFT from "./vendor/demucs/kissfft.mjs";

export const model = {
  url: "https://huggingface.co/aaatmy/uvr-mdx-net-onnx/resolve/1d1cf7c799e578a6ba1167c6ecbb010fe4c92649/UVR-MDX-NET-Voc_FT.onnx",
  size: 66762490,
  hash: "534b2070fcc7df514b13ef660dc8cbb328679c2374d04354a5c42bb14ecce111",
};

const N = 7680, hop = 1024, bins = 3072, frames = 256;
const plane = bins * frames;
const window = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
const length = (frames - 1) * hop;
const trim = N / 2;
const usable = length - 2 * trim;

// Keep the real FFT plans and scratch buffers for the lifetime of this worker.
// 7680 isn't a power of two, so a radix-2 FFT would map frequencies incorrectly.
async function createFFT() {
  const wasm = await initFFT();
  const forward = wasm._kiss_fftr_alloc(N, 0, 0, 0);
  const inverse = wasm._kiss_fftr_alloc(N, 1, 0, 0);
  const time = wasm._allocate(N);
  const spec = wasm._allocate(N + 2);
  const samples = wasm.HEAPF32.subarray(time / 4, time / 4 + N);
  const complex = wasm.HEAPF32.subarray(spec / 4, spec / 4 + N + 2);
  return {
    samples, complex,
    analyze: () => wasm._kiss_fftr(forward, time, spec),
    synthesize: () => wasm._kiss_fftri(inverse, spec, time),
  };
}

function encode(fft, channels, start, gain) {
  const input = new Float32Array(4 * plane);
  for (const [ch, src] of channels.entries()) {
    for (let t = 0; t < frames; t++) {
      const offset = start - 2 * trim + t * hop;
      for (let i = 0; i < N; i++) {
        const j = offset + i;
        fft.samples[i] = j < 0 || j >= src.length ? 0 : src[j] * gain * window[i];
      }
      fft.analyze();
      // Layout is [L real, L imaginary, R real, R imaginary] x bin x time.
      // UVR zeros the first three bins to reject DC and subsonic noise.
      for (let k = 3; k < bins; k++) {
        const index = 2 * ch * plane + k * frames + t;
        input[index] = fft.complex[2 * k];
        input[index + plane] = fft.complex[2 * k + 1];
      }
    }
  }
  return input;
}

function decode(fft, spectrum, gain) {
  const weight = new Float32Array(usable);
  const output = [new Float32Array(usable), new Float32Array(usable)];
  for (const [ch, dst] of output.entries()) {
    for (let t = 0; t < frames; t++) {
      fft.complex.fill(0);
      for (let k = 0; k < bins; k++) {
        const index = 2 * ch * plane + k * frames + t;
        fft.complex[2 * k] = spectrum[index];
        fft.complex[2 * k + 1] = spectrum[index + plane];
      }
      fft.synthesize();
      const offset = t * hop - 2 * trim;
      for (let i = Math.max(0, -offset); i < Math.min(N, usable - offset); i++) {
        dst[offset + i] += fft.samples[i] * window[i];
        if (!ch) weight[offset + i] += window[i] ** 2;
      }
    }
    for (let i = 0; i < usable; i++) dst[i] *= 1.021 / (N * gain * weight[i]);
  }
  return output;
}

async function infer(ort, session, input) {
  const tensor = new ort.Tensor("float32", input, [1, 4, bins, frames]);
  const results = await session.run({ [session.inputNames[0]]: tensor });
  const output = results[session.outputNames[0]];
  const data = output.data;
  tensor.dispose();
  output.dispose();
  return data;
}

export async function separateMDX(ort, session, channels, denoise, progress) {
  const fft = await createFFT();
  const size = channels[0].length;
  let peak = 0;
  for (const src of channels) {
    for (let i = 0; i < size; i++) peak = Math.max(peak, Math.abs(src[i]));
  }
  const output = [new Float32Array(size), new Float32Array(size)];
  if (!peak) return output;
  const gain = 1 / peak;
  const overlap = denoise ? 64 * hop : 24 * hop;
  const stride = usable - overlap;
  const count = 1 + Math.ceil(Math.max(0, size - usable) / stride);
  for (let n = 0; n < count; n++) {
    const start = n * stride;
    const label = `đoạn ${n + 1}/${count}`;
    progress(`Đang tách giọng · ${label}`, n ? Math.floor(n * 100 / count) : null);
    const input = encode(fft, channels, start, gain);
    const prediction = await infer(ort, session, input);
    if (denoise) {
      // Average the estimates for normal and inverted polarity to cancel
      // artifacts that don't reverse polarity with the source.
      progress(`Đang khử nhiễu · ${label}`, Math.floor((n + 0.5) * 100 / count));
      for (let i = 0; i < input.length; i++) input[i] = -input[i];
      const inverted = await infer(ort, session, input);
      for (let i = 0; i < prediction.length; i++) prediction[i] = (prediction[i] - inverted[i]) / 2;
    }
    const segment = decode(fft, prediction, gain);
    for (let i = 0; i < Math.min(usable, size - start); i++) {
      const w = n && i < overlap ? 0.5 - 0.5 * Math.cos(Math.PI * i / overlap) : 1;
      for (let ch = 0; ch < 2; ch++) {
        const v = segment[ch][i];
        if (!Number.isFinite(v)) throw Error("Invalid UVR output");
        output[ch][start + i] += w * (v - output[ch][start + i]);
      }
    }
  }
  return output;
}
