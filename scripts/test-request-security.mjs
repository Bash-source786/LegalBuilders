import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const source = readFileSync("lib/request-security.ts", "utf8");
const compiled = ts.transpile(source, { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 });
const module = { exports: {} };
runInNewContext(compiled, {
  module,
  exports: module.exports,
  URL,
  Request,
  process: { env: { PRECEDENT_SITE_URL: "https://precedent.example" } },
});
const { isSameOriginRequest, isJsonRequest } = module.exports;

const redirectSource = readFileSync("lib/safe-redirect.ts", "utf8");
const redirectCompiled = ts.transpile(redirectSource, { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 });
const redirectModule = { exports: {} };
runInNewContext(redirectCompiled, { module: redirectModule, exports: redirectModule.exports, URL });
const { safeInternalRedirect } = redirectModule.exports;
assert.equal(safeInternalRedirect("/studio?tab=code#files", "https://precedent.example"), "/studio?tab=code#files");
assert.equal(safeInternalRedirect("//attacker.example/path", "https://precedent.example"), "/");
assert.equal(safeInternalRedirect("/\\\\attacker.example/path", "https://precedent.example"), "/");
assert.equal(safeInternalRedirect("https://attacker.example/path", "https://precedent.example"), "/");
assert.equal(safeInternalRedirect("javascript:alert(1)", "https://precedent.example"), "/");

assert.equal(isSameOriginRequest(new Request("https://precedent.example/api", { method: "POST", headers: { origin: "https://precedent.example" } })), true);
assert.equal(isSameOriginRequest(new Request("https://internal.railway.app/api", { method: "POST", headers: { origin: "https://precedent.example" } })), true);
assert.equal(isSameOriginRequest(new Request("https://precedent.example/api", { method: "POST", headers: { origin: "https://attacker.example" } })), false);
assert.equal(isSameOriginRequest(new Request("https://precedent.example/api", { method: "POST" })), false);
assert.equal(isSameOriginRequest(new Request("https://precedent.example/api", { method: "POST", headers: { origin: "not a url" } })), false);
assert.equal(isJsonRequest(new Request("https://precedent.example/api", { method: "POST", headers: { "content-type": "application/json; charset=utf-8" } })), true);
assert.equal(isJsonRequest(new Request("https://precedent.example/api", { method: "POST", headers: { "content-type": "text/plain" } })), false);

const mutationRoutes = [
  "app/api/studio/projects/route.ts",
  "app/api/studio/projects/[id]/route.ts",
  "app/api/studio/projects/[id]/versions/route.ts",
  "app/api/notifications/sprint-interest/route.ts",
  "app/api/ai/code/route.ts",
];
for (const path of mutationRoutes) {
  const route = readFileSync(path, "utf8");
  assert.ok(route.includes("isSameOriginRequest"), path + " must reject cross-origin mutations.");
}
assert.ok(readFileSync("app/api/studio/projects/route.ts", "utf8").includes("isJsonRequest"));
assert.ok(readFileSync("app/api/studio/projects/[id]/route.ts", "utf8").includes("isJsonRequest"));
assert.ok(readFileSync("app/api/studio/projects/[id]/versions/route.ts", "utf8").includes("isJsonRequest"));
assert.ok(readFileSync("app/api/ai/code/route.ts", "utf8").includes("isJsonRequest"));
const aiRoute = readFileSync("app/api/ai/code/route.ts", "utf8");
const builder = readFileSync("app/build/page.tsx", "utf8");
const studio = readFileSync("app/studio/page.tsx", "utf8");
assert.ok(aiRoute.includes("body.externalDataConsent !== true"), "AI API must reject requests without explicit external-provider data-sharing consent.");
assert.ok(builder.includes("externalDataConsent") && builder.includes("I understand that my prompt and selected project context are sent"), "Builder must explain external data transfer and require consent.");
assert.ok(studio.includes("externalDataConsent") && studio.includes("I understand that my prompt and project files are sent"), "Studio must explain external data transfer and require consent.");
assert.ok(builder.includes("setExternalDataConsent(false)") && studio.includes("setExternalDataConsent(false)"), "Changing AI inputs must invalidate prior consent.");

process.stdout.write("Precedent authenticated API request-security tests passed.\n");
