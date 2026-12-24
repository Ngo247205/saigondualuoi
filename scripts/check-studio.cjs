const fs = require("node:fs");
const ts = require("typescript");
const path = require("node:path");
const assert = require("node:assert/strict");
const modules = new Map();
function load(id) {
  if (id === "server-only") return {};
  if (!id.startsWith("@/")) return require(id);
  if (modules.has(id)) return modules.get(id);
  const code = fs.readFileSync(path.join("src", id.slice(2) + ".ts"), "utf8");
  const js = ts.transpileModule(code, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports = {};
  modules.set(id, exports);
  new Function("require", "exports", js)(load, exports);
  return exports;
}
const { getStudioCatalogForViewer } = load("@/lib/studio-pro.server");
const { createStudioProject, projectSchema } = load("@/lib/studio-model");
const { createSlideScene } = load("@/lib/studio-layout");
const guest = getStudioCatalogForViewer(false);
const full = getStudioCatalogForViewer(true);
const { FREE_TEMPLATE_COUNT, PRO_TEMPLATE_COUNT, TOTAL_TEMPLATE_COUNT } = load("@/lib/studio-plans");
assert.equal(full.totalCount, TOTAL_TEMPLATE_COUNT);
assert.equal(full.freeCount, FREE_TEMPLATE_COUNT);
assert.equal(full.proCount, PRO_TEMPLATE_COUNT);
assert.equal(new Set(full.templates.map((t) => t.id)).size, full.totalCount);
assert.equal(guest.templates.length, full.totalCount);
const { generateProjectFromContent } = load("@/lib/studio-generator");
const options = {
  topic: "Mẫu dài", purpose: "presentation", audience: "", kind: "slides",
  style: "folio", themeId: "forest", font: "Times New Roman",
  content: Array.from({ length: 42 }, (_, i) => `# Chủ đề ${i + 1}\n- Ví dụ minh họa về chủ đề này`).join("\n\n"),
};
for (const slideCountMode of ["custom", "auto"]) {
  const generate = (maxPages) => generateProjectFromContent({ ...options, maxPages, slideCountMode, targetSlides: 50 });
  const small = generate(15);
  assert.equal(small.status, "exceeds_limit");
  assert.equal(small.naturalProject, null);
  assert.ok(small.notesCondensedProject.slides.length <= 15);
  const large = generate(50);
  assert.equal(large.status, "ready");
  assert.ok(large.project.slides.length > 30 && large.project.slides.length <= 50);
  projectSchema.parse(large.project);
}
const testProject = createStudioProject(full.templates[0]);
const pages = (n) => Array.from({ length: n }, (_, i) => ({ ...testProject.slides[0], id: String(i) }));
assert.ok(projectSchema.safeParse({ ...testProject, slides: pages(100) }).success);
assert.equal(projectSchema.safeParse({ ...testProject, slides: pages(101) }).success, false);

let slideCount = 0;
let newSlides = 0;
for (const template of full.templates) {
  const { id, edition } = template;
  const sample = guest.templates.find((item) => item.id === id);
  const locked = full.proTemplateIds.includes(id);
  const project = projectSchema.parse(createStudioProject(template));
  assert.ok(guest.categories.includes(template.category), id);
  assert.ok(guest.styleTags.includes(template.styleTag), id);
  assert.equal(sample.pageCount, project.slides.length, id);
  if (edition) {
    assert.equal(locked, edition === "pro", id);
    assert.ok(project.slides.length >= (locked ? 8 : 6), id);
    newSlides += project.slides.length;
  }
  if (locked) {
    assert.ok(sample.coverOnly, id);
    assert.deepEqual(sample.sections, [], id);
    assert.equal(sample.closingTitle, undefined, id);
    assert.equal(sample.closingSubtitle, undefined, id);
    assert.deepEqual(createStudioProject(sample).slides, project.slides.slice(0, 1), id);
  } else {
    assert.deepEqual(sample, template);
  }
  if (project.kind !== "slides") continue;
  project.slides.forEach((slide, i) => {
    const scene = createSlideScene(project, slide, i);
    assert.deepEqual(scene.warnings, [], id + " / " + i + " " + scene.warnings.join(" "));
    assert.ok(scene.nodes.some((node) => node.kind === "text"), id);
    if (slide.image && edition) assert.ok(scene.nodes.some((node) => node.kind === "image"), id);
    for (const node of scene.nodes) {
      if (node.kind === "image") assert.ok(fs.existsSync(path.join("public", node.data)), node.data);
      if (!edition) continue;
      assert.ok(node.x >= 0 && node.x + node.w <= 1280.01 && node.y >= 0 && node.y + node.h <= 720.01, id);
    }
    slideCount++;
  });
}
for (const { project } of load("@/lib/studio-pro.server").getProShowcaseItemsServer()) {
  assert.equal(project.slides.length, 1);
}
console.log(`Studio: ${full.totalCount} designs, ${full.proCount} Pro, ${slideCount} PowerPoint pages (${newSlides} new). Layouts and cover restrictions OK.`);
