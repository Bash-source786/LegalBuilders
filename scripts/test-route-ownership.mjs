import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";

const page = readFileSync("app/page.tsx", "utf8");
const client = readFileSync("app/home-client.tsx", "utf8");
const members = readFileSync("app/members/[username]/page.tsx", "utf8");
const people = readFileSync("app/people/[username]/page.tsx", "utf8");
const layout = readFileSync("app/layout.tsx", "utf8");
function walk(dir) { return readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(`${dir}/${entry.name}`) : [`${dir}/${entry.name}`]); }
const duplicateStylesheetImports = walk("app").filter(path => (path.endsWith(".tsx") || path.endsWith(".ts") || path.endsWith(".jsx") || path.endsWith(".js")) && path !== "app/layout.tsx" && readFileSync(path, "utf8").includes("public.css"));

assert.match(page, /import HomeClient from ["']\.\/home-client["']/);
assert.doesNotMatch(page, /^["']use client["'];/m, "The route entry must remain a server component.");
assert.match(client, /^["']use client["'];/m, "Browser interactions must stay inside the client component.");
assert.match(members, /redirect\(.*\/people\//, "Legacy member URLs must redirect to the canonical public profile route.");
assert.doesNotMatch(members, /createSupabaseServerClient|from\(["']profiles["']\)/, "The legacy route must not duplicate profile data access.");
assert.match(people, /is_public/);
assert.doesNotMatch(people, /public\.css/, "The profile route must not re-import the root stylesheet.");
assert.equal((layout.match(/import ["']\.\/public\.css["']/g) || []).length, 1, "The public stylesheet must have one root owner.");
assert.deepEqual(duplicateStylesheetImports, [], "Only the root layout may import the public stylesheet.");

console.log("Precedent homepage, public profile route and stylesheet ownership are consistent.");
