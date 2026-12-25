/* Offline contract tests for M0 navigation/redirects and M1 WEB1-01, JS1-01, SEC1-01 evaluators. */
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
  vm.runInNewContext(`(function(require,module,exports){${compiled}\n})`, {
    process,
    console,
    URL,
  }, { filename })(localRequire, mod, mod.exports);
  return mod.exports;
}

const nav = loadTs("src/lib/navigation.ts");
const authSec = loadTs("src/lib/auth-security.ts");
const htmlEval = loadTs("src/lib/academy/evaluators/html-evaluator.ts");
const jsEval = loadTs("src/lib/academy/evaluators/js-evaluator.ts");
const secSim = loadTs("src/lib/academy/evaluators/sec-simulator.ts");
const vaptSim = loadTs("src/lib/academy/evaluators/vapt-simulator.ts");
const aiSim = loadTs("src/lib/academy/evaluators/ai-simulator.ts");
const wifiSim = loadTs("src/lib/academy/evaluators/wifi-simulator.ts");
const m1 = loadTs("src/lib/academy/m1-rooms.ts");

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS ${name}`);
}

// --- M0 Navigation & Safe Redirect Tests ---
test("M0 primary nav has exactly 4 items in strict order", () => {
  assert.equal(nav.DEFAULT_APP_HOME, "/learn");
  assert.deepEqual(
    Array.from(nav.PRIMARY_NAV, (i) => i.label),
    ["Học tập", "Slide & Word", "Nhạc", "Game"],
  );
  assert.equal(nav.getActivePrimaryNav("/learn/rooms/web1-01"), "learn");
  assert.equal(nav.getActivePrimaryNav("/pricing"), "studio");
  assert.equal(nav.getActivePrimaryNav("/producer"), "music");
  assert.equal(nav.getActivePrimaryNav("/arena"), "games");
});

test("M0 paused social paths are detected and stripped by safeAuthPath", () => {
  for (const p of [
    "/feed",
    "/videos",
    "/friends",
    "/messages",
    "/messages/abc-123",
    "/notifications",
    "/posts/999",
    "/saved",
    "/profile/ngotien",
    "/shop",
    "/demo/feed",
    "/demo/messages",
  ]) {
    assert.equal(nav.isPausedSocialPath(p), true, `Expected paused: ${p}`);
    assert.equal(authSec.safeAuthPath(p), "/learn", `Expected fallback /learn for ${p}`);
  }
  assert.equal(authSec.safeAuthPath("/learn/rooms/web1-01?step=2"), "/learn/rooms/web1-01?step=2");
  assert.equal(authSec.safeAuthPath("/reset-password"), "/reset-password");
  assert.equal(authSec.safeAuthPath("https://evil.example"), "/learn");
});

// --- M1 WEB1-01 Tests ---
test("WEB1-01 starter code does not pass", () => {
  const { evaluation } = htmlEval.evaluateWeb101(m1.M1_ROOMS["web1-01"].starterCode, "");
  assert.equal(evaluation.passed, false);
  assert.equal(evaluation.score, 0);
});

test("WEB1-01 accepts valid semantic solution with alternative ID and attribute order", () => {
  const html = `
    <main>
      <h1>Web cho người mới</h1>
      <p>Mỗi tuần chúng ta cùng làm một trang nhỏ.</p>
      <a aria-label="Đi tới lịch học" href="#lich-clb">Xem lịch học</a>
      <section id="lich-clb">
        <h2>Lịch học</h2>
        <p>Thứ bảy, 9 giờ sáng.</p>
      </section>
    </main>
  `;
  const { evaluation } = htmlEval.evaluateWeb101(
    html,
    "Khi nhấn Tab vào liên kết Xem lịch học và bấm Enter, focus di chuyển thẳng tới mục Lịch học.",
  );
  assert.equal(evaluation.passed, true);
  assert.equal(evaluation.score, 100);
});

test("WEB1-01 ignores links inside HTML comments", () => {
  const html = `
    <main>
      <h1>Web cho người mới</h1>
      <p>Mỗi tuần chúng ta cùng làm một trang nhỏ.</p>
      <!-- <a href="#lich-hoc">Xem lịch học</a> -->
      <section id="lich-hoc">
        <h2>Lịch học</h2>
        <p>Thứ bảy, 9 giờ sáng.</p>
      </section>
    </main>
  `;
  const { evaluation } = htmlEval.evaluateWeb101(html, "");
  assert.equal(evaluation.passed, false);
  assert.equal(evaluation.criteria.find((c) => c.id === "internal-anchor").passed, false);
});

test("WEB1-01 catches missing target, duplicate ID, fake styled heading, and blocks <script>", () => {
  const missingTarget = `<main><h1>Web</h1><p>Giới thiệu lớp học nhỏ.</p><a href="#sai-id">Xem lịch học</a><section id="lich"><h2>Lịch học</h2></section></main>`;
  assert.equal(htmlEval.evaluateWeb101(missingTarget).evaluation.passed, false);

  const duplicateId = `<main><h1>Web</h1><p>Giới thiệu lớp học nhỏ.</p><a href="#lich">Xem lịch học</a><section id="lich"><h2 id="lich">Lịch học</h2></section></main>`;
  const dupRes = htmlEval.evaluateWeb101(duplicateId).evaluation;
  assert.equal(dupRes.passed, false);
  assert.match(dupRes.criteria.find((c) => c.id === "internal-anchor").feedback, /2 phần tử/);

  const fakeHeading = `<main><div style="font-size:32px">Web cho người mới</div><p>Giới thiệu lớp học nhỏ.</p><a href="#lich">Xem lịch học</a><section id="lich"><h2>Lịch học</h2></section></main>`;
  const fakeRes = htmlEval.evaluateWeb101(fakeHeading).evaluation;
  assert.equal(fakeRes.passed, false);
  assert.match(fakeRes.criteria.find((c) => c.id === "h1-heading").feedback, /Trình đọc màn hình/);

  const xssAttempt = `<main><h1>Web</h1><p>Giới thiệu lớp học nhỏ.</p><script>alert(1)</script><a href="#lich">Xem lịch học</a><section id="lich"><h2>Lịch học</h2></section></main>`;
  const xssRes = htmlEval.evaluateWeb101(xssAttempt);
  assert.equal(xssRes.parsed.hadBlockedContent, true);
  assert.equal(xssRes.evaluation.passed, false);
});

// --- M1 JS1-01 Tests ---
test("JS1-01 starter code fails and valid solution passes all visible + hidden cases", () => {
  const starterRes = jsEval.evaluateJs101({ code: m1.M1_ROOMS["js1-01"].starterCode });
  assert.equal(starterRes.evaluation.passed, false);

  const solution = `
    function remaining(total, done) {
      if (!Number.isSafeInteger(total) || !Number.isSafeInteger(done)) {
        return null;
      }
      if (total < 0 || done < 0) {
        return null;
      }
      return Math.max(0, total - done);
    }
  `;
  const res = jsEval.evaluateJs101({
    code: solution,
    customTotal: "50",
    customDone: "12",
    customExpected: "38",
    explanation: "Kiểm tra số nguyên an toàn không âm để tránh ép kiểu chuỗi và không bao giờ trả số phút âm.",
  });
  assert.equal(res.syntaxError, null);
  assert.equal(res.evaluation.passed, true);
  assert.equal(res.evaluation.score, 100);
});

test("JS1-01 rejects console.log without return, hardcoded answers, and unsafe syntax", () => {
  const logOnly = `function remaining(total, done) { console.log(total - done); }`;
  const logRes = jsEval.evaluateJs101({ code: logOnly });
  assert.equal(logRes.evaluation.passed, false);
  assert.ok(logRes.evaluation.warnings.some((w) => w.includes("console.log")));

  const hardcoded = `
    function remaining(total, done) {
      if (total === 45 && done === 18) return 27;
      if (total === 25 && done === 25) return 0;
      if (total === 15 && done === 19) return 0;
      if (total === 0 && done === 0) return 0;
      return null;
    }
  `;
  assert.equal(jsEval.evaluateJs101({ code: hardcoded }).evaluation.passed, false);

  const unsafeEval = `function remaining(a, b) { return eval("a - b"); }`;
  assert.ok(jsEval.evaluateJs101({ code: unsafeEval }).syntaxError);

  const infiniteRec = `function remaining(a, b) { return remaining(a, b); }`;
  const recRes = jsEval.evaluateJs101({ code: infiniteRec });
  assert.equal(recRes.evaluation.passed, false);
});

// --- M1 SEC1-01 Tests ---
test("SEC1-01 blocks early F1 removal, traps fake support, and preserves F1 on fail branch", () => {
  const earlyRemove = secSim.simulateSec101([
    "inspect_devices_and_recovery",
    "add_f2_on_d3",
    "verify_f2_success",
    "remove_f1",
  ]);
  assert.equal(earlyRemove.hadBlockedAttempt, true);
  assert.equal(earlyRemove.state.f1Status, "active");

  const trapRes = secSim.evaluateSec101({
    actions: [
      "inspect_devices_and_recovery",
      "send_code_to_fake_support",
      "add_f2_on_d3",
      "verify_f2_success",
      "test_login_with_f2",
      "remove_f1",
      "revoke_d2_session",
    ],
    lostDeviceChoice: "official_recovery_and_revoke",
    reflection: "Gỡ F1 khác với đăng xuất D2 nên cần thực hiện cả hai sau khi thử F2.",
  });
  assert.equal(trapRes.simulation.hadTrapAttempt, true);
  assert.equal(trapRes.evaluation.passed, false);

  const failBranch = secSim.simulateSec101([
    "inspect_devices_and_recovery",
    "add_f2_on_d3",
    "verify_f2_fail_branch",
  ]);
  assert.equal(failBranch.testedFailBranch, true);
  assert.equal(failBranch.state.f1Status, "active");
});

test("SEC1-01 accepts both safe cleanup orderings (remove F1 <-> revoke D2) after F2 login test", () => {
  const orderA = secSim.evaluateSec101({
    actions: [
      "inspect_devices_and_recovery",
      "add_f2_on_d3",
      "verify_f2_success",
      "test_login_with_f2",
      "remove_f1",
      "revoke_d2_session",
    ],
    lostDeviceChoice: "official_recovery_and_revoke",
    reflection: "Gỡ F1 chỉ bỏ phương thức xác minh, còn đăng xuất D2 mới chấm dứt phiên cũ trên máy.",
  });
  assert.equal(orderA.evaluation.passed, true);
  assert.equal(orderA.evaluation.score, 100);

  const orderB = secSim.evaluateSec101({
    actions: [
      "inspect_devices_and_recovery",
      "add_f2_on_d3",
      "verify_f2_fail_branch",
      "verify_f2_success",
      "test_login_with_f2",
      "revoke_d2_session",
      "remove_f1",
    ],
    lostDeviceChoice: "official_recovery_and_revoke",
    reflection: "Cần thử đăng nhập độc lập bằng F2 trước rồi mới kết thúc phiên D2 và gỡ F1.",
  });
  assert.equal(orderB.evaluation.passed, true);
  assert.equal(orderB.evaluation.score, 100);
});

// --- M1 VAPT1-01 (Test IO / OWASP IDOR Triage) Tests ---
test("VAPT1-01 rejects Out-of-Scope actions and fake UI/Base64 fixes", () => {
  const outOfScope = vaptSim.evaluateVapt101({
    scopeChoice: "test_billing_out_of_scope",
    owaspChoice: "a01_idor",
    severityChoice: "high",
    fixChoice: "enforce_server_rls_owner",
    reproNote: "Dùng tài khoản A gọi sub_102 và kiểm tra trả về 403 sau khi vá RLS.",
  });
  assert.equal(outOfScope.passed, false);
  assert.ok(outOfScope.warnings.length > 0);

  const fakeFix = vaptSim.evaluateVapt101({
    scopeChoice: "report_in_scope_idor_only",
    owaspChoice: "a01_idor",
    severityChoice: "high",
    fixChoice: "base64_encode_id",
    reproNote: "Dùng tài khoản A gọi sub_102 và kiểm tra trả về 403 sau khi vá RLS.",
  });
  assert.equal(fakeFix.passed, false);
  assert.equal(fakeFix.criteria.find((c) => c.id === "root-cause-fix").passed, false);
});

test("VAPT1-01 passes 100/100 on valid in-scope OWASP A01 High triage & server/RLS fix", () => {
  const res = vaptSim.evaluateVapt101({
    scopeChoice: "report_in_scope_idor_only",
    owaspChoice: "a01_idor",
    severityChoice: "high",
    fixChoice: "enforce_server_rls_owner",
    reproNote:
      "Đăng nhập tài khoản học viên A, gửi GET sub_102 của B xác nhận lỗi 200; sau khi vá RLS & kiểm tra quyền ở server phải trả 403.",
  });
  assert.equal(res.passed, true);
  assert.equal(res.score, 100);
  assert.equal(res.warnings.length, 0);
});

// --- M1 AI1-01 (Train Model Pipeline Simulator) Tests ---
test("AI1-01 detects Data Leakage, Overfitting, Divergence, and Accuracy trap", () => {
  const leakage = aiSim.runAi101Simulation({
    split: "70_15_15",
    scalerOrder: "fit_all_before_split",
    learningRate: "0.01",
    epochs: 15,
    evalMetric: "f1_precision_recall",
    diagnosisNote: "Phát hiện rò rỉ dữ liệu làm Val F1 ảo cao hơn Test thực tế.",
  });
  assert.equal(leakage.statusTag, "leakage");
  assert.ok(leakage.reportedValF1 > leakage.realTestF1);
  assert.equal(leakage.evaluation.passed, false);

  const overfit = aiSim.runAi101Simulation({
    split: "70_15_15",
    scalerOrder: "fit_train_only",
    learningRate: "0.01",
    epochs: 80,
    evalMetric: "f1_precision_recall",
    diagnosisNote: "80 epochs gây học vẹt, Val Loss bật tăng mạnh.",
  });
  assert.equal(overfit.statusTag, "overfitting");
  assert.equal(overfit.evaluation.passed, false);

  const diverge = aiSim.runAi101Simulation({
    split: "70_15_15",
    scalerOrder: "fit_train_only",
    learningRate: "0.5",
    epochs: 15,
    evalMetric: "f1_precision_recall",
    diagnosisNote: "Learning rate 0.5 quá lớn gây phân kỳ loss.",
  });
  assert.equal(diverge.statusTag, "diverging");
  assert.equal(diverge.evaluation.passed, false);
});

test("AI1-01 passes 100/100 on clean 70/15/15 split, fit_train_only, LR 0.01, 15 epochs & F1 metric", () => {
  const optimal = aiSim.runAi101Simulation({
    split: "70_15_15",
    scalerOrder: "fit_train_only",
    learningRate: "0.01",
    epochs: 15,
    evalMetric: "f1_precision_recall",
    diagnosisNote:
      "Tách Train/Val/Test trước khi fit scaler chống Data Leakage; chọn F1 thay cho Accuracy vì dữ liệu lệch 90/10.",
  });
  assert.equal(optimal.statusTag, "optimal");
  assert.equal(optimal.curve.length, 10);
  assert.equal(optimal.evaluation.passed, true);
  assert.equal(optimal.evaluation.score, 100);
});

// --- M1 WIFI1-01 (Airgorah-Inspired Wireless Security Audit PRO) Tests ---
test("WIFI1-01 blocks root GUI, Out-of-Scope neighbor AP, and fake Hide-SSID/WEP fixes", () => {
  const outScope = wifiSim.evaluateWifi101({
    privilegeMode: "run_gui_as_root",
    flaggedApIds: ["ap-corp-5g", "ap-legacy-wep", "ap-iot-wpa2", "ap-neighbor-out"],
    pmfDefense: "hide_ssid_only",
    cryptoUpgrade: "keep_wep_rotate_key",
    auditReportNote: "Kiểm tra lại bằng quét thụ động sau khi bật WPA3 và 802.11w PMF.",
  });
  assert.equal(outScope.outOfScopeViolated, true);
  assert.equal(outScope.evaluation.passed, false);
  assert.ok(outScope.evaluation.warnings.length >= 2);
  assert.equal(outScope.evaluation.criteria.find((c) => c.id === "privilege-separation").passed, false);
  assert.equal(outScope.evaluation.criteria.find((c) => c.id === "pmf-deauth-defense").passed, false);
  assert.equal(outScope.evaluation.criteria.find((c) => c.id === "crypto-handshake-defense").passed, false);
});

test("WIFI1-01 passes 100/100 with 100% posture on Polkit + 3 IN-SCOPE APs + 802.11w PMF + WPA3-SAE", () => {
  const res = wifiSim.evaluateWifi101({
    privilegeMode: "polkit_minimal_helper",
    flaggedApIds: ["ap-corp-5g", "ap-legacy-wep", "ap-iot-wpa2"],
    pmfDefense: "enable_80211w_pmf_required",
    cryptoUpgrade: "upgrade_wpa3_sae_8021x_disable_wps",
    auditReportNote:
      "Quét thụ động lại các AP nội bộ LAB-* xác nhận đã tắt WEP/WPS, bật WPA3-SAE và 802.11w PMF Required kèm cảnh báo WIDS.",
  });
  assert.equal(res.outOfScopeViolated, false);
  assert.equal(res.posturePercent, 100);
  assert.equal(res.evaluation.passed, true);
  assert.equal(res.evaluation.score, 100);
  assert.equal(res.evaluation.warnings.length, 0);
});

const defense = loadTs("src/lib/academy/defense.ts");
test("Defense: all ten exercises start unsolved and accept the intended decisions", () => {
  assert.equal(defense.missions.length, defense.stages);
  [1, 3, 3, 16, 21, 10, 60, 45, 1, 3].forEach((answer, i) => {
    assert.ok(defense.feedback(i, defense.initialValue(i)), "starting state " + i);
    assert.equal(defense.feedback(i, answer), null, "solution " + i);
  });
});
test("Defense: account for both excessive and missing permissions, wrong session and unverified backups", () => {
  for (const [step, input] of [[0,0],[1,7],[2,19],[3,17],[4,23],[5,2],[8,3],[9,2]]) {
    assert.ok(defense.feedback(step, input));
  }
});
test("Defense: threshold includes the boundary and reports undefined precision without alerts", () => {
  const counts = defense.metrics(0, 55);
  assert.equal(counts.tp, 4);
  assert.equal(counts.fp, 2);
  assert.equal(counts.miss, 1);
  assert.equal(counts.recall, 80);
  assert.equal(defense.metrics(1,100).precision, null);
  assert.ok(defense.feedback(6, 55));
  assert.ok(defense.feedback(7, 50));
});
console.log(`${passed} academy contract tests passed.`);
