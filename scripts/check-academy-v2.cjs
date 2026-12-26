/* Unit tests for Academy v2 upgrades:
 * 1. Taxonomy integrity across all 75 courses, 9 faculties, Cấp 0..4, separated Game/Ads/English, 20 security labs mapped
 * 2. Deep Lab boundary grading: Web Incident (5% & reject HTTP 200 leak + variants), Server Recovery (19 pass vs 20 fail + 0 traffic),
 *    IAM (2 allowed cells, over-privilege vs false-denial), SOC (no same-second T8 merge, dedupe, 100-sample p95),
 *    CSS sandbox sanitize & 360/768/1366, Game 30/60/120 FPS + AABB edge-touch, Ads dedupe + break-even 60k, English <= 50w + speculation block.
 */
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
  if (filename.endsWith(".json")) {
    const data = JSON.parse(fs.readFileSync(filename, "utf8"));
    cache.set(filename, { exports: data });
    return data;
  }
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
      resolveJsonModule: true,
    },
  }).outputText;
  vm.runInNewContext(`(function(require,module,exports){${compiled}\n})`, {
    process,
    console,
    URL,
  }, { filename })(localRequire, mod, mod.exports);
  return mod.exports;
}

const taxonomy = loadTs("src/lib/academy/taxonomy.ts");
const deepLabs = loadTs("src/lib/academy/deep-labs.ts");

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS ${name}`);
}

test("Taxonomy: 75 courses -> 9 faculties, separated Game/Ads/English, 20 security labs mapped", () => {
  const res = taxonomy.validateTaxonomyIntegrity();
  assert.equal(res.ok, true, res.errors.join("; "));
  assert.equal(taxonomy.ACADEMY_FACULTIES.length, 9);
  assert.equal(taxonomy.COURSE_TAXONOMY_TABLE.length, 75);
  assert.equal(taxonomy.getCourseTaxonomy("LAB38").facultyId, "english-it");
  assert.equal(taxonomy.getCourseTaxonomy("LAB39").facultyId, "game");
  assert.equal(taxonomy.getCourseTaxonomy("LAB40").facultyId, "marketing-ads");
  assert.equal(taxonomy.getCourseTaxonomy("LAB23").majorId, "sec-appsec");
  assert.equal(taxonomy.getCourseTaxonomy("LAB29").majorId, "sec-cloud");
  assert.equal(taxonomy.getCourseTaxonomy("LAB30").majorId, "sec-devsecops");
  assert.equal(taxonomy.getCourseTaxonomy("LAB35").majorId, "sec-ir-recovery");
});

test("Deep Lab 1 (Web Incident): 200 OK / 190 matched / 10 missing = 5%, 48 separate 403s, rejects HTTP 200 leak", () => {
  const ds = deepLabs.generateWebIncidentDataset("baseline");
  assert.equal(ds.successTotal, 200);
  assert.equal(ds.matchedAuthCount, 190);
  assert.equal(ds.missingTraceCount, 10);
  assert.equal(ds.deniedTotal, 48);
  assert.equal(ds.expectedMissingPercent, 5);

  const wrongLeak = deepLabs.gradeWebIncidentLab(ds, {
    selectedIds: ds.missingIds,
    missingPercentInput: 5,
    conclusionChoice: "all_200_are_data_leak",
    matrix: { ownerStatus: 200, ownerRows: 1, guestStatus: 403, guestRows: 0, tutorStatus: 403, tutorRows: 0 },
    handoverOwner: "An",
    handoverRecheck: "16:00",
    handoverNote: "Đối soát 10 bản ghi thiếu dấu vết ở bảng API.",
  });
  assert.equal(wrongLeak.passed, false);

  const pass = deepLabs.gradeWebIncidentLab(ds, {
    selectedIds: ds.missingIds,
    missingPercentInput: 5,
    conclusionChoice: "reconcile_missing_no_proven_leak",
    matrix: { ownerStatus: 200, ownerRows: 1, guestStatus: 403, guestRows: 0, tutorStatus: 403, tutorRows: 0 },
    handoverOwner: "An",
    handoverRecheck: "16:00",
    handoverNote: "Tách 10 ID thiếu dấu vết để đối soát log API/DB mà không quy chụp lộ dữ liệu.",
  });
  assert.equal(pass.passed, true);
  assert.equal(pass.score, 100);

  // Variant checks denominator change & duplicate injection
  const variant = deepLabs.generateWebIncidentDataset("variant_denom");
  assert.equal(variant.successTotal, 250);
  assert.equal(variant.expectedMissingPercent, 6);
});

test("Deep Lab 2 (Server Recovery): 15 windows, strict boundary 19 PASSES vs 20 FAILS on 2000 reqs < 1%", () => {
  const ds = deepLabs.generateServerRecoveryDataset("baseline");
  assert.equal(ds.windowsBeforeRollback.length, 15);
  assert.equal(ds.windowsAfterRollback.length, 15);
  assert.equal(ds.maxAllowedErrors, 19);
  assert.equal(ds.failingBoundaryErrors, 20);

  const base = {
    markedReleaseMinute: ds.releaseMinute,
    rollbackSimulated: true,
    boundary20PassesChoice: "fail",
    zeroTrafficMeaningChoice: "undefined_wait_traffic",
    closureDecision: "close_release_track_disk_separately",
    planOwner: "Minh SRE",
    planRecheck: "+15m",
    planStopCondition: "Dừng phát hành ngay nếu 5xx >= 1% hoặc đĩa >= 95%",
  };

  // 20 errors is exact 1% -> MUST FAIL
  const fail20 = deepLabs.gradeServerRecoveryLab(ds, { ...base, maxErrorsAllowedInput: 20 });
  assert.equal(fail20.passed, false);

  // 19 errors (< 1%) -> MUST PASS 100/100
  const pass19 = deepLabs.gradeServerRecoveryLab(ds, { ...base, maxErrorsAllowedInput: 19 });
  assert.equal(pass19.passed, true);
  assert.equal(pass19.score, 100);
});

test("Deep Lab 3 (IAM): exactly 2 cells allowed, distinguishes over-privilege vs false denial", () => {
  const overPriv = deepLabs.gradeIamLab({
    allowedCells: ["c1_active_read", "c1_active_comment", "c1_active_grade"],
    testedExpiredClock: true,
    allowedCountInput: 2,
    handoverNote: "Kiểm lại quyền cache sau 17:00 xác nhận 403.",
  });
  assert.equal(overPriv.passed, false);
  assert.match(overPriv.rubric.find((r) => r.id === "action").feedbackVi, /Cấp thừa/);

  const falseDeny = deepLabs.gradeIamLab({
    allowedCells: ["c1_active_read"],
    testedExpiredClock: true,
    allowedCountInput: 2,
    handoverNote: "Kiểm lại quyền cache sau 17:00 xác nhận 403.",
  });
  assert.equal(falseDeny.passed, false);
  assert.match(falseDeny.rubric.find((r) => r.id === "evidence").feedbackVi, /Từ chối nhầm/);

  const exact = deepLabs.gradeIamLab({
    allowedCells: ["c1_active_read", "c1_active_comment"],
    testedExpiredClock: true,
    allowedCountInput: 2,
    handoverNote: "Kiểm lại quyền cache sau 17:00 xác nhận hết hiệu lực.",
  });
  assert.equal(exact.passed, true);
  assert.equal(exact.score, 100);
});

test("Deep Lab 4 (SOC): blocks same-second T8 merge, deduplicates EV-02-DUP, verifies 100-sample p95=900ms", () => {
  assert.equal(deepLabs.SOC_100_SAMPLES.length, 100);
  assert.equal(deepLabs.computeNearestRankPercentile(deepLabs.SOC_100_SAMPLES, 95), 900);

  const trapT8 = deepLabs.gradeSocLab({
    correlatedT9EventIds: ["EV-01", "EV-02", "EV-03", "EV-04"],
    p95Input: 900,
    knownFacts: "Trace T9 gồm Edge/API/DB và p95 = 900ms.",
    unknownGaps: "Chưa xác minh mối liên hệ giữa T8 và hàng đợi.",
  });
  assert.equal(trapT8.passed, false);

  const exact = deepLabs.gradeSocLab({
    correlatedT9EventIds: ["EV-01", "EV-02", "EV-04"],
    p95Input: 900,
    knownFacts: "Trace T9 gồm 3 sự kiện duy nhất; p95 từ 100 mẫu là 900ms.",
    unknownGaps: "Chưa rõ nguyên nhân độ trễ Worker T8 và thiếu liên kết hàng đợi.",
  });
  assert.equal(exact.passed, true);
  assert.equal(exact.score, 100);
});

test("Deep Labs 5-7 (CSS sandbox, Game 30/60/120 FPS + AABB, Ads dedupe/60k, English <=50w)", () => {
  // CSS starter overflows 360px; clean responsive CSS + label passes 100/100
  const cssBroken = deepLabs.evaluateCssOverflowFix(deepLabs.STARTER_BROKEN_CSS, false, "");
  assert.equal(cssBroken.viewports[0].overflows, true);
  assert.equal(cssBroken.grade.passed, false);

  const fixedCss = `.promo-card { width: 100%; max-width: 680px; display: flex; flex-wrap: wrap; gap: 16px; }
  .promo-input { width: 100%; max-width: 100%; min-width: 0; }
  .promo-input:focus-visible, .promo-btn:focus-visible { outline: 2px solid #0891b2; }`;
  const cssPass = deepLabs.evaluateCssOverflowFix(
    fixedCss,
    true,
    "Kiểm tra scrollWidth <= clientWidth ở 360px, 768px và 1366px.",
  );
  assert.equal(cssPass.grade.passed, true);
  assert.equal(cssPass.grade.score, 100);

  // Game 30/60/120 FPS delta-time = 0 drift; AABB edge-touch (8,0) = no area overlap
  assert.equal(deepLabs.simulateGameMotionAtFps(30, 120, true).errorPx, 0);
  assert.equal(deepLabs.simulateGameMotionAtFps(60, 120, true).errorPx, 0);
  assert.equal(deepLabs.simulateGameMotionAtFps(120, 120, true).errorPx, 0);
  assert.equal(deepLabs.checkAabbOverlap({ x: 0, y: 0, w: 8, h: 8 }, { x: 4, y: 4, w: 8, h: 8 }).areaOverlap, true);
  const edge = deepLabs.checkAabbOverlap({ x: 0, y: 0, w: 8, h: 8 }, { x: 8, y: 0, w: 8, h: 8 });
  assert.equal(edge.areaOverlap, false);
  assert.equal(edge.edgeTouchOnly, true);
  const gamePass = deepLabs.gradeGameLab({
    testedAll3Fps: true,
    deltaError120Input: 0,
    edgeTouchHitsChoice: "no_hit",
    verticalMissHitsChoice: "no_hit",
    handoverNote: "Kiểm thử trên Godot 4 ở 30/60/120 FPS và tọa độ Y lệch.",
  });
  assert.equal(gamePass.passed, true);
  assert.equal(gamePass.score, 100);

  // Ads: dedupe indices 2 & 10, break-even 60k, Group B wins CPA, small sample caveat
  const adsPass = deepLabs.gradeAdsLab({
    flaggedDuplicateIndices: [2, 10],
    breakEvenCpaK: 60,
    betterCpaGroup: "B",
    sampleSizeCaveat: "Cỡ mẫu chỉ có 10 đơn duy nhất nên cần gom thêm dữ liệu giả lập.",
  });
  assert.equal(adsPass.passed, true);
  assert.equal(adsPass.score, 100);

  // English: blocks causal speculation, passes <=50w timestamped update
  const engBad = deepLabs.gradeEnglishReportLab({
    reportText: "The release definitely caused timeouts at 09:04. Access returned at 09:20. Update at 10:00.",
    practicedSpeaking: true,
  });
  assert.equal(engBad.passed, false);

  const engOk = deepLabs.gradeEnglishReportLab({
    reportText: "We observed timeouts at 09:04 following the 09:00 release. The team restored access at 09:20. We will publish an update at 10:00.",
    practicedSpeaking: true,
  });
  assert.equal(engOk.passed, true);
  assert.equal(engOk.score, 100);
});

console.log(`${passed} academy-v2 unit tests passed.`);
