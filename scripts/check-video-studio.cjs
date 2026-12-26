/* Unit tests for Video Studio schema, migration, split, trim, undo/redo, captions, templates, storyboard, and frame-state evaluator. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const cache = new Map();

function loadTs(relPath) {
  const filename = path.resolve(root, relPath);
  if (cache.has(filename)) return cache.get(filename).exports;
  const mod = { exports: {} };
  cache.set(filename, mod);
  const localRequire = (id) => {
    if (id.startsWith("@/")) return loadTs(`src/${id.slice(2)}.ts`);
    if (id.startsWith(".")) {
      const resolved = path.resolve(path.dirname(filename), id);
      if (fs.existsSync(resolved)) return loadTs(path.relative(root, resolved));
      if (fs.existsSync(`${resolved}.ts`)) return loadTs(path.relative(root, `${resolved}.ts`));
    }
    return require(id);
  };
  const compiled = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
    },
  }).outputText;
  vm.runInNewContext(
    `(function(require,module,exports){${compiled}\n})`,
    { process, console, URL, structuredClone },
    { filename },
  )(localRequire, mod, mod.exports);
  return mod.exports;
}

const schema = loadTs("src/lib/video-studio/schema.ts");
const timeline = loadTs("src/lib/video-studio/timeline.ts");
const commands = loadTs("src/lib/video-studio/commands.ts");
const captions = loadTs("src/lib/video-studio/captions.ts");
const templates = loadTs("src/lib/video-studio/templates.ts");
const storyboard = loadTs("src/lib/video-studio/storyboard.ts");

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS ${name}`);
}

test("Schema round-trip parse and legacy v0 draft migration", () => {
  const empty = schema.createEmptyProject({ name: "Clip thử nghiệm", aspectRatio: "9:16" });
  const roundTripped = schema.VideoProjectSchema.parse(JSON.parse(JSON.stringify(empty)));
  assert.equal(roundTripped.version, 1);
  assert.equal(roundTripped.canvas.width, 720);
  assert.equal(roundTripped.canvas.height, 1280);

  // Legacy v0 draft using seconds instead of microseconds
  const legacy = {
    id: "legacy_1",
    name: "Nháp cũ v0",
    aspectRatio: "16:9",
    clips: [
      { id: "c1", kind: "video", label: "Intro", startSec: 0, inSec: 1.5, durationSec: 4 },
    ],
  };
  const migrated = schema.migrateAndParseProject(legacy);
  assert.equal(migrated.version, 1);
  assert.equal(migrated.canvas.aspectRatio, "16:9");
  assert.equal(migrated.canvas.width, 1280);
  assert.equal(migrated.tracks[0].clips.length, 1);
  assert.equal(migrated.tracks[0].clips[0].inUs, 1_500_000);
  assert.equal(migrated.tracks[0].clips[0].durationUs, 4_000_000);
});

test("Timeline split keeps exact source inUs on second segment (including speed != 1)", () => {
  let proj = schema.createEmptyProject();
  proj = timeline.addClip(proj, {
    id: "v1",
    trackId: "track-video-main",
    assetId: "asset1",
    kind: "video",
    label: "Main",
    startUs: 1_000_000,
    inUs: 500_000,
    durationUs: 4_000_000,
    transform: schema.createDefaultTransform(),
    gain: 1,
    opacity: 1,
    speed: 1.5,
    fadeInUs: 0,
    fadeOutUs: 0,
    muted: false,
    transitionIn: { type: "none", durationUs: 0 },
    shortMediaPolicy: "hold-last-frame",
  });

  // Split at t = 3.0s (2.0s into the clip). Segment 2 source offset = 500_000 + 2_000_000 * 1.5 = 3_500_000
  const { project: afterSplit, rightClipId } = timeline.splitClipAt(proj, "v1", 3_000_000);
  assert.ok(rightClipId);
  const clips = afterSplit.tracks[0].clips;
  assert.equal(clips.length, 2);
  assert.equal(clips[0].startUs, 1_000_000);
  assert.equal(clips[0].durationUs, 2_000_000);
  assert.equal(clips[0].inUs, 500_000);
  assert.equal(clips[1].startUs, 3_000_000);
  assert.equal(clips[1].durationUs, 2_000_000);
  assert.equal(clips[1].inUs, 3_500_000);

  // Reject degenerate split outside or too close to edge
  const bad = timeline.splitClipAt(proj, "v1", 1_020_000);
  assert.equal(bad.rightClipId, null);
});

test("Timeline trim enforces non-negative duration, boundary clamps, and proportional inUs", () => {
  let proj = schema.createEmptyProject();
  proj = timeline.addClip(proj, {
    id: "v1",
    trackId: "track-video-main",
    assetId: "a1",
    kind: "video",
    label: "Clip",
    startUs: 2_000_000,
    inUs: 1_000_000,
    durationUs: 3_000_000,
    transform: schema.createDefaultTransform(),
    gain: 1,
    opacity: 1,
    speed: 1,
    fadeInUs: 0,
    fadeOutUs: 0,
    muted: false,
    transitionIn: { type: "none", durationUs: 0 },
    shortMediaPolicy: "hold-last-frame",
  });

  // Trim start forward by 1s -> startUs=3s, inUs=2s, durationUs=2s
  const trimmedStart = timeline.trimClipStart(proj, "v1", 3_000_000);
  const c1 = trimmedStart.tracks[0].clips[0];
  assert.equal(c1.startUs, 3_000_000);
  assert.equal(c1.inUs, 2_000_000);
  assert.equal(c1.durationUs, 2_000_000);

  // Attempt to trim past end -> clamped to MIN_CLIP_DURATION_US (never negative!)
  const clamped = timeline.trimClipStart(proj, "v1", 99_000_000);
  assert.equal(clamped.tracks[0].clips[0].durationUs, schema.MIN_CLIP_DURATION_US);

  // Trim end below start -> clamped to MIN_CLIP_DURATION_US
  const clampedEnd = timeline.trimClipEnd(proj, "v1", 0);
  assert.equal(clampedEnd.tracks[0].clips[0].durationUs, schema.MIN_CLIP_DURATION_US);
});

test("Ripple delete closes gap while normal delete preserves later clip timestamps", () => {
  let proj = schema.createEmptyProject();
  proj = timeline.addClip(proj, {
    id: "c1",
    trackId: "track-video-main",
    assetId: null,
    kind: "color",
    label: "C1",
    startUs: 0,
    inUs: 0,
    durationUs: 2_000_000,
    transform: schema.createDefaultTransform(),
    gain: 1,
    opacity: 1,
    speed: 1,
    fadeInUs: 0,
    fadeOutUs: 0,
    muted: false,
    transitionIn: { type: "none", durationUs: 0 },
    shortMediaPolicy: "hold-last-frame",
  });
  proj = timeline.addClip(proj, {
    id: "c2",
    trackId: "track-video-main",
    assetId: null,
    kind: "color",
    label: "C2",
    startUs: 2_000_000,
    inUs: 0,
    durationUs: 3_000_000,
    transform: schema.createDefaultTransform(),
    gain: 1,
    opacity: 1,
    speed: 1,
    fadeInUs: 0,
    fadeOutUs: 0,
    muted: false,
    transitionIn: { type: "none", durationUs: 0 },
    shortMediaPolicy: "hold-last-frame",
  });

  const keepGap = timeline.deleteClip(proj, "c1", false);
  assert.equal(keepGap.tracks[0].clips[0].startUs, 2_000_000);

  const ripple = timeline.deleteClip(proj, "c1", true);
  assert.equal(ripple.tracks[0].clips[0].startUs, 0);
});

test("Command history commits interactive drag as 1 single undo step and supports redo", () => {
  let proj = schema.createEmptyProject({ name: "Start" });
  let hist = commands.createHistory(proj);

  // Begin drag transaction with 5 intermediate updates -> ends as 1 undo step
  hist = commands.beginTransaction(hist);
  for (let i = 1; i <= 5; i++) {
    hist = commands.updateTransaction(hist, { ...hist.present, name: `Drag ${i}` });
  }
  hist = commands.endTransaction(hist);

  assert.equal(hist.present.name, "Drag 5");
  assert.equal(hist.past.length, 1);

  hist = commands.undoEdit(hist);
  assert.equal(hist.present.name, "Start");
  assert.equal(commands.canUndo(hist), false);
  assert.equal(commands.canRedo(hist), true);

  hist = commands.redoEdit(hist);
  assert.equal(hist.present.name, "Drag 5");
});

test("Captions SRT/VTT parser sanitizes HTML, detects overlaps, ignores touching boundaries, and round-trips", () => {
  const dirtySrt = `1
00:00:00,500 --> 00:00:03,000
<b>Xin chào</b> <script>alert(1)</script>Việt Nam

2
00:00:02,000 --> 00:00:04,500
Câu hai bị chồng 1 giây

3
00:00:04,500 --> 00:00:06,000
Câu ba chạm biên (không chồng)
`;
  const parsed = captions.parseSubtitles(dirtySrt);
  assert.equal(parsed.format, "srt");
  assert.equal(parsed.cues.length, 3);
  assert.equal(parsed.cues[0].text.includes("<script>"), false);
  assert.equal(parsed.cues[0].text.includes("<b>"), false);
  assert.ok(parsed.cues[0].text.includes("Việt Nam"));

  const overlaps = captions.detectOverlappingCues(parsed.cues);
  assert.equal(overlaps.length, 1);
  assert.equal(overlaps[0].overlapUs, 1_000_000);

  const fixed = captions.resolveOverlappingCues(parsed.cues);
  assert.equal(captions.detectOverlappingCues(fixed).length, 0);

  const serialized = captions.serializeSrt(fixed);
  const reParsed = captions.parseSubtitles(serialized);
  assert.equal(reParsed.cues.length, 3);
  assert.equal(reParsed.cues[0].startUs, fixed[0].startUs);
  assert.equal(reParsed.cues[2].endUs, fixed[2].endUs);
});

test("All 6 templates have distinct rhythms, handle short video cleanly, and recalculate overlap duration", () => {
  assert.equal(templates.VIDEO_TEMPLATES.length, 6);
  const rhythms = new Set(templates.VIDEO_TEMPLATES.map((t) => t.rhythmLabel));
  assert.equal(rhythms.size, 6);

  const shortVideoAsset = {
    id: "vid_short",
    name: "short-2s.mp4",
    kind: "video",
    mimeType: "video/mp4",
    sizeBytes: 12000,
    width: 720,
    height: 1280,
    durationUs: 1_500_000, // 1.5s video into a 4s slot!
    hasAudio: true,
    thumbnails: [],
    waveform: [],
    missing: false,
    isSample: false,
  };

  // Hold-last-frame keeps 15s duration without stretching audio
  const holdProj = templates.instantiateTemplate(templates.VIDEO_TEMPLATES[0], [shortVideoAsset], {
    shortMediaPolicy: "hold-last-frame",
  });
  assert.equal(timeline.getProjectDurationUs(holdProj), 15_000_000);
  // At t=1.8s (past 1.5s video duration), video clamps to last frame and audio layer is NOT stretched!
  const frameAt18 = timeline.computeFrameState(holdProj, 1_800_000);
  assert.equal(frameAt18.visualLayers.length, 1);
  assert.equal(frameAt18.visualLayers[0].sourceTimeUs, 1_499_999);
  assert.equal(frameAt18.audioLayers.length, 0);

  // Trim-slot shortens first slot to 1.5s -> total 14.5s
  const trimProj = templates.instantiateTemplate(templates.VIDEO_TEMPLATES[0], [shortVideoAsset], {
    shortMediaPolicy: "trim-slot",
  });
  assert.equal(timeline.getProjectDurationUs(trimProj), 14_500_000);

  // Overlap transitions recalculate shorter total duration
  const overlapProj = templates.instantiateTemplate(templates.VIDEO_TEMPLATES[0], [], {
    overlapTransitions: true,
  });
  assert.ok(timeline.getProjectDurationUs(overlapProj) < 15_000_000);
});

test("Local rule storyboard parser produces schema-valid JSON and builds timeline project", () => {
  const plan = storyboard.parsePromptToStoryboard("Giới thiệu khóa CSS 15 giây, 4 cảnh");
  assert.equal(plan.engine, "local-rules");
  assert.equal(plan.totalDurationSec, 15);
  assert.equal(plan.scenes.length, 4);
  const sumSec = plan.scenes.reduce((s, sc) => s + sc.durationSec, 0);
  assert.equal(sumSec, 15);

  const proj = storyboard.storyboardToProject(plan);
  assert.equal(proj.tracks[0].clips.length, 4);
  assert.equal(timeline.getProjectDurationUs(proj), 15_000_000);
});

console.log(`${passed} Video Studio engine unit tests passed.`);
