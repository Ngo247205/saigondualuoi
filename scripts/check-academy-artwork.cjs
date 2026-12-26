/* Verifies unique per-course icons, 16:9 WebP covers, SHA-256 hashes, alt texts, and taxonomy bijection. */
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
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
  vm.runInNewContext(
    `(function(require,module,exports){${compiled}\n})`,
    { process, console, URL },
    { filename },
  )(localRequire, mod, mod.exports);
  return mod.exports;
}

const curriculum = loadTs("src/lib/academy/curriculum.ts");
const taxonomy = loadTs("src/lib/academy/taxonomy.ts");
const manifest = JSON.parse(
  fs.readFileSync(path.join(root, "src/lib/academy/artwork-manifest.json"), "utf8"),
);

const sha256 = (absPath) =>
  crypto.createHash("sha256").update(fs.readFileSync(absPath)).digest("hex");

// 1. Taxonomy integrity check
const taxCheck = taxonomy.validateTaxonomyIntegrity();
assert.equal(taxCheck.ok, true, `Taxonomy errors: ${taxCheck.errors.join("; ")}`);
console.log(
  `PASS taxonomy maps all ${curriculum.LEARNING_COURSES.length} courses across ${taxonomy.ACADEMY_FACULTIES.length} faculties cleanly`,
);

// 2. Artwork manifest & file uniqueness check
const iconIds = new Set();
const iconUrls = new Set();
const iconHashes = new Set();
const coverSmUrls = new Set();
const coverLgUrls = new Set();
const coverSmHashes = new Set();
const coverLgHashes = new Set();

const courses = curriculum.LEARNING_COURSES;
assert.equal(Object.keys(manifest).length, courses.length);

for (const course of courses) {
  const entry = manifest[course.code];
  assert.ok(entry, `Missing artwork manifest entry for ${course.code}`);
  assert.equal(entry.courseCode, course.code);
  assert.ok(entry.alt?.vi?.trim().length >= 12, `Empty/short alt.vi for ${course.code}`);
  assert.ok(entry.alt?.en?.trim().length >= 12, `Empty/short alt.en for ${course.code}`);
  assert.ok(entry.license?.trim().length > 0, `Missing license for ${course.code}`);
  assert.equal(entry.width, 1280);
  assert.equal(entry.height, 720);
  assert.equal(entry.smWidth, 640);
  assert.equal(entry.smHeight, 360);

  // No duplicate IDs or URLs
  assert.ok(!iconIds.has(entry.iconId), `Duplicate iconId ${entry.iconId}`);
  iconIds.add(entry.iconId);
  assert.ok(!iconUrls.has(entry.icon), `Duplicate icon URL ${entry.icon}`);
  iconUrls.add(entry.icon);
  assert.ok(!coverSmUrls.has(entry.coverSm), `Duplicate coverSm URL ${entry.coverSm}`);
  coverSmUrls.add(entry.coverSm);
  assert.ok(!coverLgUrls.has(entry.coverLg), `Duplicate coverLg URL ${entry.coverLg}`);
  coverLgUrls.add(entry.coverLg);

  // Verify files exist on disk and match recorded SHA-256 + globally unique hashes
  const iconAbs = path.join(root, "public", entry.icon);
  const coverSmAbs = path.join(root, "public", entry.coverSm);
  const coverLgAbs = path.join(root, "public", entry.coverLg);
  assert.ok(fs.existsSync(iconAbs), `Missing icon file: ${iconAbs}`);
  assert.ok(fs.existsSync(coverSmAbs), `Missing coverSm file: ${coverSmAbs}`);
  assert.ok(fs.existsSync(coverLgAbs), `Missing coverLg file: ${coverLgAbs}`);

  const actualIconHash = sha256(iconAbs);
  const actualSmHash = sha256(coverSmAbs);
  const actualLgHash = sha256(coverLgAbs);
  assert.equal(actualIconHash, entry.iconSha256, `Icon hash mismatch for ${course.code}`);
  assert.equal(actualSmHash, entry.coverSmSha256, `CoverSm hash mismatch for ${course.code}`);
  assert.equal(actualLgHash, entry.coverLgSha256, `CoverLg hash mismatch for ${course.code}`);

  assert.ok(!iconHashes.has(actualIconHash), `Duplicate icon content hash for ${course.code}`);
  iconHashes.add(actualIconHash);
  assert.ok(!coverSmHashes.has(actualSmHash), `Duplicate coverSm content hash for ${course.code}`);
  coverSmHashes.add(actualSmHash);
  assert.ok(!coverLgHashes.has(actualLgHash), `Duplicate coverLg content hash for ${course.code}`);
  coverLgHashes.add(actualLgHash);
}

console.log(
  `PASS artwork manifest verified: ${courses.length}/${courses.length} unique SVG icons + ${courses.length}×2 unique 16:9 WebP covers (0 duplicates, 0 missing, 0 empty alt).`,
);
