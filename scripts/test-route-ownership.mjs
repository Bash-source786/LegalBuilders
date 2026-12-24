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
const publicCss = readFileSync("app/public.css", "utf8");
assert.equal((publicCss.match(/\.public-checkbox\s*\{/g) || []).length, 1, "The public checkbox base rule must have one owner.");
assert.equal((publicCss.match(/\.public-checkbox input\s*\{/g) || []).length, 1, "The public checkbox input rule must have one owner.");
assert.equal((publicCss.match(/\.site-nav nav a,\.site-nav-account\s*\{/g) || []).length, 1, "The shared public navigation link rule must have one base owner.");
assert.doesNotMatch(publicCss, /\.site-nav nav\{order:3;/, "Superseded mobile navigation order overrides must not return.");
assert.doesNotMatch(publicCss, /\.site-nav nav a\{font-size:11px/, "Superseded mobile navigation font-size overrides must not return.");
assert.doesNotMatch(publicCss, /\.site-nav-account\{margin-left:auto\}/, "Superseded mobile account alignment must not return.");

function collectCssRules(source, context = "root", rules = []) {
  let i = 0;
  while (i < source.length) {
    while (i < source.length && /\s/.test(source[i])) i++;
    if (source.startsWith("/*", i)) {
      const end = source.indexOf("*/", i + 2);
      i = end < 0 ? source.length : end + 2;
      continue;
    }
    if (i >= source.length) break;

    const start = i;
    let quote = null;
    let parens = 0;
    while (i < source.length) {
      const ch = source[i];
      if (quote) {
        if (ch === "\\") i += 2;
        else { if (ch === quote) quote = null; i++; }
        continue;
      }
      if (ch === "'" || ch === '"') { quote = ch; i++; continue; }
      if (ch === "(") { parens++; i++; continue; }
      if (ch === ")") { parens = Math.max(0, parens - 1); i++; continue; }
      if (parens === 0 && (ch === "{" || ch === ";")) break;
      i++;
    }
    if (i >= source.length) break;
    const header = source.slice(start, i).trim().replace(/\s+/g, " ");
    const delimiter = source[i++];
    if (delimiter === ";") continue;

    const bodyStart = i;
    let depth = 1;
    quote = null;
    while (i < source.length && depth) {
      const ch = source[i];
      if (quote) {
        if (ch === "\\") i += 2;
        else { if (ch === quote) quote = null; i++; }
        continue;
      }
      if (ch === "'" || ch === '"') { quote = ch; i++; continue; }
      if (source.startsWith("/*", i)) {
        const end = source.indexOf("*/", i + 2);
        i = end < 0 ? source.length : end + 2;
        continue;
      }
      if (ch === "{") depth++;
      else if (ch === "}") depth--;
      i++;
    }
    const body = source.slice(bodyStart, i - 1);
    if (header.startsWith("@")) {
      collectCssRules(body, context + " " + header, rules);
    } else if (!header.startsWith("@")) {
      rules.push(context + "|" + header + "|" + body.trim().replace(/\s+/g, " "));
    }
  }
  return rules;
}
const parserFixture = collectCssRules(".duplicate { color: red; }\n.duplicate { color: red; }\n@media (max-width: 600px) { .duplicate { color: red; } .duplicate { color: red; } }\n@keyframes pulse { from { opacity: 0; } from { opacity: 0; } }");
assert.equal(parserFixture.length, 6, "The CSS scanner must parse ordinary, media and keyframe rules.");
const fixtureSeen = new Set();
const fixtureDuplicates = parserFixture.filter(rule => fixtureSeen.has(rule) || !fixtureSeen.add(rule));
assert.equal(fixtureDuplicates.length, 3, "The CSS scanner must detect exact duplicate rules in root, media and keyframe contexts.");

const globalsCss = readFileSync("app/globals.css", "utf8");
assert.equal((globalsCss.match(/:root\{color-scheme:light/g) || []).length, 1, "The light theme palette must have one base owner.");
assert.equal((globalsCss.match(/html,body\{/g) || []).length, 1, "The document base rule must have one owner.");
assert.equal((globalsCss.match(/\\.gh\\{/g) || []).length, 1, "The app shell base rule must have one owner.");
for (const file of ["app/globals.css", "app/public.css"]) {
  const rules = collectCssRules(readFileSync(file, "utf8"));
  const seen = new Set();
  const duplicates = rules.filter(rule => seen.has(rule) || !seen.add(rule));
  assert.deepEqual(duplicates, [], `${file} must not contain exact duplicate rules in the same media context.`);
}


console.log("Precedent homepage, public profile route and stylesheet ownership are consistent.");
