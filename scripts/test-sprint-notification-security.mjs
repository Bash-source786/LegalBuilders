import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const migration = readFileSync("supabase/migrations/20261221170000_secure_sprint_notification_claims.sql", "utf8").toLowerCase();
const route = readFileSync("app/api/notifications/sprint-interest/route.ts", "utf8");

assert.match(migration, /create or replace function public\.claim_sprint_notification\(\)[\s\S]*?security invoker/);
assert.match(migration, /create or replace function public\.complete_sprint_notification\(\)[\s\S]*?security invoker/);
assert.match(migration, /grant execute on function public\.claim_sprint_notification\(\) to authenticated/);
assert.match(migration, /grant execute on function public\.complete_sprint_notification\(\) to authenticated/);
assert.match(migration, /drop function if exists public\.complete_sprint_notification\(boolean\)/);
assert.match(migration, /using \(user_id = \(select auth\.uid\(\)\)\)/);
assert.match(migration, /with check \(user_id = \(select auth\.uid\(\)\)\)/);
assert.ok(!/create or replace function public\.claim_sprint_notification\(\)[\s\S]*?security definer/.test(migration));
assert.ok(!/create or replace function public\.complete_sprint_notification\(\)[\s\S]*?security definer/.test(migration));
assert.ok(route.includes('db.rpc("claim_sprint_notification")'));
assert.ok(route.includes('db.rpc("complete_sprint_notification")'));
assert.ok(!route.includes("p_sent: false"), "A failed send must not release its claim for replay.");
assert.ok(!route.includes("complete_sprint_notification", route.indexOf("catch (error)")), "The catch path must let failed claims expire.");

process.stdout.write("Precedent Sprint notification security tests passed.\n");
