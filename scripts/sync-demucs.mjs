import { copyFile, mkdir } from "node:fs/promises";

// Serve the worker dependencies from our origin, separate from the Next.js client bundle.
const dir = new URL("../public/vendor/demucs/", import.meta.url);
await mkdir(dir, { recursive: true });
for (const file of ["processor.js", "fft.js", "constants.js", "../LICENSE"]) {
  await copyFile(new URL("../node_modules/demucs-web/src/" + file, import.meta.url),
    new URL(file === "../LICENSE" ? "demucs-LICENSE.txt" : file, dir));
}
for (const file of ["kissfft.mjs", "kissfft.wasm", "../LICENSE"]) {
  await copyFile(new URL("../node_modules/kissfft-wasm/lib/" + file, import.meta.url),
    new URL(file === "../LICENSE" ? "kissfft-LICENSE.txt" : file, dir));
}
for (const file of [
  "ort.wasm.min.mjs", "ort-wasm-simd-threaded.mjs", "ort-wasm-simd-threaded.wasm",
  "ort.webgpu.min.mjs", "ort-wasm-simd-threaded.asyncify.mjs", "ort-wasm-simd-threaded.asyncify.wasm",
]) {
  await copyFile(new URL("../node_modules/onnxruntime-web/dist/" + file, import.meta.url),
    new URL(file, dir));
}
