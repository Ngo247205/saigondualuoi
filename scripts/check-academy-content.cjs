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
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS ${name}`);
}

check("17 learning paths and 52 planned courses exist with unique slugs and roadmap skills", () => {
  assert.equal(curriculum.LEARNING_PATHS.length, 17);
  assert.equal(curriculum.LEARNING_COURSES.length, 52);
  const pathSlugs = new Set(curriculum.LEARNING_PATHS.map((p) => p.slug));
  const courseCodes = new Set(curriculum.LEARNING_COURSES.map((c) => c.code));
  const courseSlugs = new Set(curriculum.LEARNING_COURSES.map((c) => c.slug));
  assert.equal(pathSlugs.size, 17);
  assert.equal(courseCodes.size, 52);
  assert.equal(courseSlugs.size, 52);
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

check("57 rooms preserve all 48 rooms.plan.json entries + 9 modern IT rooms & 36 SEC rooms", () => {
  assert.equal(curriculum.ROOM_PLANS.length, 57);
  const roomIds = new Set(curriculum.ROOM_PLANS.map((r) => r.id));
  assert.equal(roomIds.size, 57);
  for (const baseRoom of roomsJson) {
    assert.ok(roomIds.has(baseRoom.id), `Missing baseline room ${baseRoom.id} from rooms.plan.json`);
  }
  const secRooms = curriculum.ROOM_PLANS.filter((r) => r.course.startsWith("SEC"));
  assert.equal(secRooms.length, 36);
  const openRooms = curriculum.ROOM_PLANS.filter((r) => r.status === "published");
  assert.deepEqual(
    Array.from(openRooms.map((r) => r.id)).sort(),
    ["AI1-01", "JS1-01", "SEC1-01", "VAPT1-01", "WEB1-01", "WIFI1-01"],
  );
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
