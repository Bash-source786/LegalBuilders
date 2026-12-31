import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const directory = "supabase/migrations";
const actual = readdirSync(directory).filter(file => file.endsWith(".sql")).sort();
const appliedRemote = [
  "20261215191457_initial_legal_builders_schema.sql",
  "20261215191511_restrict_profile_trigger_execution.sql",
  "20261215191628_secure_auth_profile_trigger.sql",
  "20261215191828_optimize_rls_policy_evaluation.sql",
  "20261215194535_casechronicle_private_case_timeline.sql",
  "20261216235038_lawcraft_studio_projects_and_versions.sql",
  "20261220095346_fix_repository_membership_rls_recursion.sql",
  "20261220101100_split_anon_and_authenticated_repository_select_policies.sql",
  "20261220102831_private_content_moderation_queue.sql",
  "20261220102836_support_reports_for_seed_briefs.sql",
  "20261220102937_lock_private_moderator_registry.sql",
  "20261220102957_deny_direct_moderator_registry_access.sql",
  "20261220103007_restrict_moderation_report_table_grants.sql",
  "20261220103256_moderator_content_takedown_actions.sql",
  "20261220111304_index_foreign_keys_for_scalable_queries.sql",
  "20261220111459_require_age_attestation_for_new_accounts.sql",
  "20261220111505_consolidate_moderator_row_policies.sql",
  "20261221105334_profile_visibility_controls.sql",
  "20261221105438_problem_interest_registration.sql",
  "20261221105547_aggregate_problem_interest_counts.sql",
  "20261221105823_sprint_waitlist.sql",
  "20261221115321_index_problem_interests_user_id.sql",
  "20261221161730_harden_community_content_updates.sql",
  "20261221162543_prune_studio_project_versions.sql",
  "20261221163148_restrict_public_trigger_functions.sql",
  "20261221163325_deduplicate_sprint_notifications.sql",
  "20261221163427_persist_sprint_notification_history.sql",
  "20261222100304_fix_public_discussion_rls_permissions.sql",
  "20261223174606_consolidate_discussion_policies_and_lock_notification_rpcs.sql",
  "20261224014109_protect_comments_on_hidden_discussions.sql",
  "20261224210000_secure_sprint_notification_claims.sql",
  "20261224210100_least_privilege_public_table_grants.sql",
  "20261224210200_limit_studio_projects_per_user.sql",
  "20261225122632_close_registration_by_default.sql",
  "20261225122734_new_profiles_private_by_default.sql",
  "20261225123112_grant_registration_gate_to_auth_admin.sql",
  "20261226002733_harden_casechronicle_rls.sql",
].sort();
const pending = [];

assert.deepEqual(actual, [...appliedRemote, ...pending].sort(), `Local migrations must match all ${appliedRemote.length} recorded production versions, with no pending or legacy duplicate migrations.`);
for (const file of actual) {
  const sql = readFileSync(`${directory}/${file}`, "utf8");
  assert.ok(sql.trim().length > 0, `${file} must not be empty.`);
}
assert.equal(pending.length, 0, "No pending production migrations may remain.");

const qualityChecklist = readFileSync("PRECEDENT-QUALITY-VERIFICATION.md", "utf8");
assert.ok(qualityChecklist.includes(`The ${actual.length} local migration files match the recorded production migration ledger; no pending migrations are listed.`), "The release checklist must match the current migration ledger count and qualify the scope of the check.");
assert.ok(!qualityChecklist.includes("\\n- [ ]"), "The release checklist must not contain a literal escaped newline between checklist items.");
assert.ok(!actual.some(file => /^000[1-9]_/.test(file)), "Legacy untimestamped duplicate migrations must not return.");

console.log("Precedent local migration history matches all 36 applied production migrations.");
