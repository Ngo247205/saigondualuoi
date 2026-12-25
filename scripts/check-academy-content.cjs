/* Validates Academy curriculum schema, slugs, prerequisites, M1 room specs, and search. */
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

const curriculum = loadTs("src/lib/academy/curriculum.ts");
const m1 = loadTs("src/lib/academy/m1-rooms.ts");
const roomsJson = JSON.parse(
  fs.readFileSync(path.resolve(root, "docs/academy/rooms.plan.json"), "utf8"),
);

let passed = 0;
const pro = loadTs("src/lib/academy/pro.ts");
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS ${name}`);
}

check("40 learning paths and 75 course entries exist with unique slugs and roadmap skills", () => {
  assert.equal(curriculum.LEARNING_PATHS.length, 40);
  assert.equal(curriculum.LEARNING_COURSES.length, 75);
  const pathSlugs = new Set(curriculum.LEARNING_PATHS.map((p) => p.slug));
  const courseCodes = new Set(curriculum.LEARNING_COURSES.map((c) => c.code));
  const courseSlugs = new Set(curriculum.LEARNING_COURSES.map((c) => c.slug));
  assert.equal(pathSlugs.size, 40);
  assert.equal(courseCodes.size, 75);
  assert.equal(courseSlugs.size, 75);
  assert.deepEqual(
    {
      "co-ban": curriculum.LEVEL_LABELS["co-ban"],
      "trung-cap": curriculum.LEVEL_LABELS["trung-cap"],
      "chuyen-sau": curriculum.LEVEL_LABELS["chuyen-sau"],
    },
    { "co-ban": "Cơ bản", "trung-cap": "Nâng cao", "chuyen-sau": "PRO" },
  );
  for (const course of curriculum.LEARNING_COURSES) {
    const skills = curriculum.getCourseSkills(course);
    assert.ok(skills.length >= 3, `Course ${course.code} should have >= 3 detailed roadmap skills`);
  }
});

check("80 entries preserve 48 base, 9 modern and 23 bilingual rooms", () => {
  assert.equal(curriculum.ROOM_PLANS.length, 80);
  const roomIds = new Set(curriculum.ROOM_PLANS.map((r) => r.id));
  assert.equal(roomIds.size, 80);
  for (const baseRoom of roomsJson) {
    assert.ok(roomIds.has(baseRoom.id), `Missing baseline room ${baseRoom.id} from rooms.plan.json`);
  }
  const secRooms = curriculum.ROOM_PLANS.filter((r) => r.course.startsWith("SEC"));
  assert.equal(secRooms.length, 36);
  const openRooms = curriculum.ROOM_PLANS.filter((r) => r.status === "published");
  assert.deepEqual(
    Array.from(openRooms.filter(r=>!r.course.startsWith("LAB")).map(r=>r.id)).sort(),
    ["AI1-01", "JS1-01", "SEC1-01", "VAPT1-01", "WEB1-01", "WIFI1-01"],
  );
});

check("23 bilingual case studies, three decisions and two capstone briefs each",()=>{
  assert.equal(pro.tracks.length,23);
  assert.equal(pro.tracks.filter(t=>t.area==="security").length,20);
  for (const item of pro.tracks) {
    assert.equal(item.steps.length,3);
    assert.ok(item.steps.every(step=>step.length===6 && step.every(text=>text.length)));
    assert.equal(item.project.length,2);
    assert.equal(item.audit.length,7);
    assert.equal(item.trace.split(" → ").length,3);
    assert.ok(Number.isInteger(item.calculation.value));
    for (const pair of [item.calculation.questions, item.calculation.solutions]) {
      assert.equal(pair.length,2);
      assert.ok(pair.every(text=>text.length>20));
    }
    assert.match(item.audit[6],/^[0-3]{1,3}$/);
    assert.ok(item.url.startsWith("https://"));
    assert.equal(curriculum.getRoomsForCourse(item.code)[0].status,"published");
  }
});

check("prerequisite graph is acyclic with no broken references", () => {
  const res = curriculum.validatePrerequisiteGraph();
  assert.equal(res.ok, true, res.errors.join("; "));
});

check("all 6 M1 rooms have complete pedagogy, 100-point steps, 3 hints & sources", () => {
  for (const slug of ["web1-01", "js1-01", "sec1-01", "vapt1-01", "ai1-01", "wifi1-01"]) {
    const room = m1.getM1RoomContent(slug);
    assert.ok(room, `Missing M1 room ${slug}`);
    const totalPoints = room.steps.reduce((s, st) => s + st.points, 0);
    assert.equal(totalPoints, 100, `${room.id} points sum to ${totalPoints}`);
    assert.equal(room.hints.length, 3);
    assert.deepEqual(
      Array.from(room.hints, (h) => h.level),
      [1, 2, 3],
    );
    assert.ok(room.selfCheck.options.some((o) => o.isCorrect));
    assert.ok(room.sources.length >= 1);
    assert.ok(room.openingScenario.length >= 20);
    assert.ok(room.workedExample.title.length >= 5);
  }
});

check("Vietnamese diacritic-insensitive search and security synonyms work", () => {
  const secNoAccent = curriculum.searchCatalog({ query: "bao mat" });
  assert.ok(secNoAccent.courses.some((c) => c.code === "SEC1"));
  assert.ok(secNoAccent.rooms.some((r) => r.id === "SEC1-01"));

  const jsSearch = curriculum.searchCatalog({ query: "JavaScript" });
  assert.ok(jsSearch.rooms.some((r) => r.id === "JS1-01"));

  const codeSearch = curriculum.searchCatalog({ query: "WEB1-01" });
  assert.equal(codeSearch.rooms.length, 1);
  assert.equal(codeSearch.rooms[0].id, "WEB1-01");

  const testIoSearch = curriculum.searchCatalog({ query: "test io" });
  assert.ok(testIoSearch.courses.some((c) => c.code === "VAPT1"));
  assert.ok(testIoSearch.rooms.some((r) => r.id === "VAPT1-01"));

  const aiSearch = curriculum.searchCatalog({ query: "train model" });
  assert.ok(aiSearch.courses.some((c) => c.code === "AI1"));
  assert.ok(aiSearch.rooms.some((r) => r.id === "AI1-01"));

  const airgorahSearch = curriculum.searchCatalog({ query: "airgorah" });
  assert.ok(airgorahSearch.courses.some((c) => c.code === "WIFI1"));
  assert.ok(airgorahSearch.rooms.some((r) => r.id === "WIFI1-01"));

  const wpa3Search = curriculum.searchCatalog({ query: "wpa3" });
  assert.ok(wpa3Search.courses.some((c) => c.code === "WIFI1"));

  const empty = curriculum.searchCatalog({ query: "khong-ton-tai-xyz-999" });
  assert.equal(empty.rooms.length, 0);
  assert.equal(empty.courses.length, 0);
});

console.log(`${passed} academy content checks passed.`);
