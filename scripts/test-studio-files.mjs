import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const source = readFileSync("lib/studio-files.ts", "utf8");
const compiled = ts.transpile(source, { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 });
const module = { exports: {} };
const sandbox = {
  module,
  exports: module.exports,
  TextEncoder,
  TextDecoder,
  Uint8Array,
  Request,
};
runInNewContext(compiled, sandbox);

const {
  isSafeStudioPath,
  isSafeGeneratedStudioPath,
  containsLikelySecret,
  validateStudioFiles,
  parseGeneratedStudioFiles,
  readJsonBody,
} = module.exports;

assert.equal(isSafeStudioPath("src/index.ts"), true);
assert.equal(isSafeStudioPath("../private.txt"), false);
assert.equal(isSafeStudioPath("/etc/passwd"), false);
assert.equal(isSafeStudioPath("C:/private.txt"), false);
assert.equal(isSafeStudioPath("src\\private.ts"), false);
assert.equal(isSafeStudioPath("src//empty.ts"), false);
assert.equal(isSafeGeneratedStudioPath(".env"), false);
assert.equal(isSafeGeneratedStudioPath(".env.production"), false);
assert.equal(isSafeGeneratedStudioPath("keys/id_rsa"), false);
assert.equal(isSafeGeneratedStudioPath("keys/private.pem"), false);
assert.equal(isSafeGeneratedStudioPath(".env.example"), true);
assert.equal(isSafeGeneratedStudioPath("secrets.json"), false);
assert.equal(isSafeGeneratedStudioPath(".aws/credentials"), false);
assert.equal(isSafeGeneratedStudioPath(".npmrc"), false);
assert.equal(containsLikelySecret("OPENAI_API_KEY=sk-proj-123456789012345678901234"), true);
assert.equal(containsLikelySecret("-----BEGIN PRIVATE KEY-----"), true);
assert.equal(containsLikelySecret("OPENAI_API_KEY=your_placeholder_value"), false);

const valid = validateStudioFiles([
  { path: "index.html", content: "<main>Legal technology</main>" },
  { path: "src/app.js", content: "document.title = 'Precedent';" },
]);
assert.equal(valid?.length, 2);
assert.equal(validateStudioFiles([
  { path: "src/app.js", content: "one" },
  { path: "SRC/APP.JS", content: "two" },
]), null);
assert.equal(validateStudioFiles([{ path: "large.txt", content: "😀".repeat(26_000) }]), null);
assert.equal(validateStudioFiles([{ path: "escaped.txt", content: String.fromCharCode(0).repeat(90_000) }]), null);
assert.equal(validateStudioFiles([{ path: "../escape.txt", content: "x" }]), null);
assert.equal(validateStudioFiles([{ path: "secrets.json", content: "{}" }]), null);
assert.equal(validateStudioFiles([{ path: "README.md", content: "ghp_abcdefghijklmnopqrstuvwxyz1234567890" }]), null);

const generated = parseGeneratedStudioFiles(JSON.stringify({
  files: [{ path: "index.html", content: "<main>Safe output</main>" }],
}), 8, 45_000);
assert.equal(generated?.length, 1);
assert.equal(parseGeneratedStudioFiles(JSON.stringify({ files: [] }), 8, 45_000)?.length, 0);
assert.equal(parseGeneratedStudioFiles(JSON.stringify({
  files: Array.from({ length: 9 }, (_, i) => ({ path: `file-${i}.txt`, content: "x" })),
}), 8, 45_000), null);
assert.equal(parseGeneratedStudioFiles(JSON.stringify({
  files: [{ path: ".env", content: "SECRET=value" }],
}), 8, 45_000), null);
assert.equal(parseGeneratedStudioFiles(JSON.stringify({
  files: [{ path: "index.html", content: "😀".repeat(12_000) }],
}), 8, 45_000), null);
assert.equal(parseGeneratedStudioFiles("not JSON", 8, 45_000), null);
assert.equal(parseGeneratedStudioFiles(JSON.stringify({
  files: [{ path: "README.md", content: "AKIA1234567890ABCDEF" }],
}), 8, 45_000), null);
const aiRoute = readFileSync("app/api/ai/code/route.ts", "utf8");
assert.ok(aiRoute.includes("containsLikelySecret(file.content)"), "AI context must be checked for credentials before being sent to a provider.");

const parsed = await readJsonBody(new Request("https://example.test", {
  method: "POST",
  body: JSON.stringify({ ok: true }),
}), 100);
assert.equal(parsed.ok, true);

let rejected = false;
try {
  await readJsonBody(new Request("https://example.test", {
    method: "POST",
    body: "x".repeat(200),
  }), 100);
} catch (error) {
  rejected = error?.name === "RequestBodyTooLargeError";
}
assert.equal(rejected, true);

const projectLimitMigration = readFileSync("supabase/migrations/20261224210200_limit_studio_projects_per_user.sql", "utf8").toLowerCase();
const projectRoute = readFileSync("app/api/studio/projects/route.ts", "utf8");
const studioPage = readFileSync("app/studio/page.tsx", "utf8");
assert.match(projectLimitMigration, /security invoker[\s\S]*?pg_advisory_xact_lock[\s\S]*?v_count >= 20/);
assert.ok(projectRoute.includes(".limit(20)"));
assert.ok(projectRoute.includes("count || 0) >= 20"));
assert.ok(studioPage.includes("Up to 20 cloud projects"));
assert.ok(studioPage.includes("validateStudioFiles(files)") && studioPage.includes("f.size>100000"), "Studio local backups and imports must use the same server-side limits.");
assert.ok(studioPage.includes("Array.isArray(d.files)") && !studioPage.includes("d.output"), "Studio must consume the validated file-array response contract.");
process.stdout.write("Studio file validation tests passed.\n");
