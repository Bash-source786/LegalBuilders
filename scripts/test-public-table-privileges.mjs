import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const migration = readFileSync("supabase/migrations/20261224210100_least_privilege_public_table_grants.sql", "utf8").toLowerCase();
const caseRlsHardening = readFileSync("supabase/migrations/20261226002733_harden_casechronicle_rls.sql", "utf8").toLowerCase();
assert.match(caseRlsHardening, /alter table public\.case_matters force row level security/);
assert.match(caseRlsHardening, /alter table public\.case_events force row level security/);
assert.match(caseRlsHardening, /created_by = \(select auth\.uid\(\)\)/, "CaseChronicle event updates must remain bound to the authenticated creator.");
const profilePage = readFileSync("app/people/[username]/page.tsx", "utf8");
const legacyProfilePage = readFileSync("app/members/[username]/page.tsx", "utf8");
const profileSettings = readFileSync("app/profile/page.tsx", "utf8");
const sprintForm = readFileSync("components/sprint-interest-form.tsx", "utf8");

assert.match(migration, /revoke truncate, references, trigger on all tables in schema public from public, anon, authenticated/);
assert.match(migration, /revoke all on table public\.profiles from public, anon, authenticated/);
const profileSelectGrant = migration.match(/grant select \(([\s\S]*?)\) on table public\.profiles to anon, authenticated/);
assert.ok(profileSelectGrant && profileSelectGrant[1].includes("is_public"), "Public profile fields must remain readable.");
assert.ok(!profileSelectGrant[1].includes("location"), "Profile location must not be granted to browser roles.");
assert.match(migration, /grant update \(display_name, is_public\) on table public\.profiles to authenticated/);
assert.match(migration, /revoke all on table public\.case_matters, public\.case_events[\s\S]*?from public, anon, authenticated/);
assert.match(migration, /grant select on table public\.problem_interest_counts to anon, authenticated/);
assert.match(migration, /revoke all on function public\.handle_new_user\(\) from public, anon, authenticated, service_role/);
assert.ok(profilePage.includes('select("id,username,display_name,headline,bio,skills,interests,created_at,is_public")'));
assert.ok(profileSettings.includes('select("username,display_name,is_public")'));
assert.ok(profilePage.includes("profile.is_public!==true"), "The canonical public profile route must enforce profile privacy.");
assert.ok(legacyProfilePage.includes("redirect(`/people/${encodeURIComponent(username)}`)"), "Legacy member URLs must redirect to the privacy-checked canonical profile route.");
assert.ok(sprintForm.includes('update({display_name:name.trim()})'));

process.stdout.write("Precedent least-privilege and profile privacy tests passed.\n");
