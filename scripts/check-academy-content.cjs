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

check("Roadmap covers every lab once, with two separate paid courses, bilingual goals and artwork", () => {
  const { stages, advanced, goals, stageOf } = loadTs("src/lib/academy/lab-map.ts");
  const sequence = Array.from(stages).flatMap(stage => Array.from(stage.codes));
  const courses = [...pro.tracks, ...advanced];
  assert.equal(advanced.length, 2);
  assert.equal(new Set(courses.map(course => course.slug)).size, courses.length);
  assert.deepEqual(sequence.sort(), courses.map(course => course.code).sort());
  for (const { code } of courses) {
    assert.equal(goals[code].length, 2);
    assert.ok(goals[code].every(text => text.trim().length > 0));
  }
  for (const { code } of advanced) {
    assert.equal(stageOf(code).id, "pentest");
    assert.ok(fs.readFileSync(path.join(root, "src/components/academy/lab-icon.tsx"), "utf8").includes(code + ":"));
  }
});

check("Incident drills differentiate spikes, worker failure, full disk and bad release", () => {
  const {baseline, tick, terminalOutput} = loadTs("src/lib/academy/incident.ts");
  const web = baseline(false);
  const surge = tick("surge",web,"start");
  const full = tick("surge",surge,"wait");
  assert.equal(full.queued,60);
  assert.equal(full.status,503);
  assert.equal(full.rejected,0);
  assert.equal(tick("surge",full,"restore").rejected,30);
  assert.equal(tick("surge",full,"limit").queued,30);
  assert.equal(tick("surge",surge,"limit").stable,1);
  assert.equal(tick("worker",tick("worker",web,"start"),"limit").queued,40);
  const disk = tick("storage",baseline(true),"start");
  assert.equal(tick("storage",disk,"rollback").errors,360);
  assert.ok(terminalOutput(disk,[disk],"storage","journalctl -u travel -n 3").includes("ENOSPC"));
  assert.equal(terminalOutput(disk,[disk],"storage","unknown"),undefined);
  assert.equal(tick("release",tick("release",baseline(true),"start"),"rollback").stable,0);
  for (const [scenario,ops] of Object.entries({
    surge:["start","wait","limit","wait","wait","wait"],
    worker:["start","wait","wait","restore","wait","wait","wait"],
    storage:["start","archive","wait","wait"],
    release:["start","rollback","archive","wait","wait"],
  })) {
    let sample=baseline(["storage","release"].includes(scenario));
    for (const op of ops) {
      assert.ok(sample.stable<3);
      const next=tick(scenario,sample,op);
      assert.equal(next.minute,sample.minute+1);
      assert.equal(next.queued+next.served+next.rejected,sample.queued+next.accepted);
      sample=next;
    }
    assert.equal(sample.stable,3,scenario);
  }
});

check("Experiment code agrees with the computed result for each valid slider combination", () => {
  const {models}=loadTs("src/lib/academy/practice-models.ts");
  const expected = pro.tracks.map(t=>t.code).filter(c=>!["LAB18","LAB19","LAB32"].includes(c));
  assert.deepEqual(Object.keys(models).sort(),Array.from(expected).sort());
  for (const model of Object.values(models)) {
    const formula=vm.runInNewContext(model.formula+"; calculate");
    const [a,b]=model.fields;
    for (let x=a[2]; x<=a[3]; x++) for(let y=b[2]; y<=b[3]; y++){
      const actual=model.rule(x,y);
      assert.ok(Number.isFinite(actual));
      assert.equal(actual,formula(x,y));
    }
  }
  assert.equal(models.LAB33.rule(5,95),100);
  assert.equal(models.LAB33.rule(6,95),900);
  assert.equal(models.LAB20.rule(1,17),0);
  assert.equal(models.LAB35.rule(15,45),2);
  assert.equal(models.LAB35.rule(16,45),1);
});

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
