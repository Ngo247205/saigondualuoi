// Render the paid route against offline entitlements. No live account changes.
const fs = require("fs"),
  ts = require("typescript"),
  assert = require("node:assert/strict");
const { renderToStaticMarkup } = require("react-dom/server");
let planCode = "free",
  status = "active",
  currentLevel = "aal1",
  profile = null;
const mocks = {
  "server-only": {},
  "@/lib/subscriptions": {
    getUserEntitlement: async () => ({ planCode, status }),
  },
  "@/lib/auth": { getCurrentProfile: async () => profile },
  "@/lib/supabase/server": {
    createClient: async () => ({
      auth: {
        mfa: {
          getAuthenticatorAssuranceLevel: async () => ({
            data: { currentLevel },
          }),
        },
      },
    }),
  },
  "@/lib/academy/pro": { tracks: [] },
  "@/components/academy/pro-lab": {},
};
function load(path) {
  let mod = { exports: {} };
  const src = ts.transpileModule(fs.readFileSync(path, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText;
  new Function("require", "exports", src)(
    (id) => mocks[id] ?? require(id),
    mod.exports,
  );
  return mod.exports;
}
for (const file of [
  "components/academy/lab-icon.tsx",
  "lib/academy/plus-cases.server.ts",
  "lib/academy/lab-access.server.ts",
  "lib/academy/lab-map.ts",
  "components/academy/plus-workshop.tsx",
]) {
  mocks["@/" + file.replace(/\.tsx?$/, "")] = load("src/" + file);
}
const Page = load("src/app/(app)/learn/pro/[slug]/page.tsx").default;
(async () => {
  for (let slug of ["pentest-report", "patch-validation"]) {
    for (let lang of ["vi", "en"]) {
      for (let row of [
        [null, "free", "active", "aal1", false],
        [{}, "free", "active", "aal1", false],
        [{}, "slide_pro", "active", "aal1", false],
        [{}, "creator_plus", "expired", "aal1", false],
        [{}, "creator_plus", "active", "aal1", true],
        [{ is_admin: true }, "free", "active", "aal1", false],
        [{ is_admin: true }, "free", "active", "aal2", true],
      ]) {
        let allowed;
        [profile, planCode, status, currentLevel, allowed] = row;
        let html = renderToStaticMarkup(
          await Page({ params: { slug }, searchParams: { lang } }),
        );
        assert.equal(
          html.includes("PT-17") || html.includes("FIX-22"),
          allowed,
        );
        assert.equal(html.includes("pricing?academy=1"), !allowed);
      }
    }
  }
  console.log("28 access renders passed");
})();
