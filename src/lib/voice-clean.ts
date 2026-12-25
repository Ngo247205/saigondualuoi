/** Speech preview. Decode locally and render a mono speech-band WAV. */
export async function cleanSpeech(file: File) {
  const context = new OfflineAudioContext(1, 1, 24000);
  const original = await context.decodeAudioData(await file.arrayBuffer());
  if (original.duration > 300)
    throw new Error("Chọn đoạn nói ngắn hơn 5 phút.");
  const ctx = new OfflineAudioContext(1, original.length, original.sampleRate);
  const input = ctx.createBufferSource();
  input.buffer = original;
  const low = ctx.createBiquadFilter();
  low.type = "highpass";
  low.frequency.value = 85;
  const high = ctx.createBiquadFilter();
  high.type = "lowpass";
  high.frequency.value = 8500;
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -22;
  compressor.ratio.value = 3;
  input.connect(low).connect(high).connect(compressor).connect(ctx.destination);
  input.start();
  const rendered = await ctx.startRendering();
  const samples = rendered.getChannelData(0);
  const data = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(data);
  const tag = (i: number, s: string) =>
    [...s].forEach((c, k) => view.setUint8(i + k, c.charCodeAt(0)));
  const u16 = (i: number, n: number) => view.setUint16(i, n, true);
  const u32 = (i: number, n: number) => view.setUint32(i, n, true);
  tag(0, "RIFF");
  u32(4, data.byteLength - 8);
  tag(8, "WAVEfmt ");
  u32(16, 16);
  u16(20, 1);
  u16(22, 1);
  u32(24, rendered.sampleRate);
  u32(28, rendered.sampleRate * 2);
  u16(32, 2);
  u16(34, 16);
  tag(36, "data");
  u32(40, data.byteLength - 44);
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const gain = Math.min(3, 0.94 / Math.max(0.001, peak));
  samples.forEach((s, i) =>
    view.setInt16(44 + 2 * i, Math.round(s * gain * 32767), true),
  );
  return new Blob([data], { type: "audio/wav" });
}
