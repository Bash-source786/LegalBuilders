-- Restrict browser roles to the operations the application actually uses.
-- Row-level security remains the ownership boundary; SQL privileges are an
-- independent first layer and must not include TRUNCATE/trigger privileges.
revoke truncate, references, trigger on all tables in schema public from public, anon, authenticated;
alter default privileges for role postgres in schema public
  revoke all on tables from public, anon, authenticated;
alter default privileges for role postgres in schema public
  revoke all on sequences from public, anon, authenticated;
alter default privileges for role postgres in schema public
  revoke execute on functions from public, anon, authenticated;

-- Private workspace and account tables.
revoke all on table public.case_matters, public.case_events,
  public.studio_projects, public.studio_project_versions,
  public.sprint_waitlist, public.moderation_reports,
  public.problem_interests, public.memberships
from public, anon, authenticated;

grant select, insert, update, delete on table public.case_matters, public.case_events to authenticated;
grant select, insert, update, delete on table public.studio_projects to authenticated;
grant select, insert on table public.studio_project_versions to authenticated;
grant select, insert, update, delete on table public.sprint_waitlist to authenticated;
grant insert, select, update on table public.moderation_reports to authenticated;
grant select, insert, delete on table public.problem_interests to authenticated;
grant select on table public.memberships to authenticated;

-- Public discovery data is readable to visitors, but writes require a session.
revoke all on table public.repositories, public.issues, public.discussions,
  public.contributions, public.comments, public.repository_members,
  public.repository_stars, public.repository_bookmarks, public.problem_interest_counts
from public, anon, authenticated;

grant select on table public.repositories, public.issues, public.discussions,
  public.contributions, public.repository_members, public.repository_stars
to anon, authenticated;
grant select, insert, update, delete on table public.repositories to authenticated;
grant insert, update on table public.issues to authenticated;
grant insert, update on table public.discussions to authenticated;
grant insert, update on table public.contributions to authenticated;
grant select, insert, delete on table public.comments to authenticated;
grant insert, update, delete on table public.repository_members to authenticated;
grant insert, delete on table public.repository_stars to authenticated;
grant select, insert, delete on table public.repository_bookmarks to authenticated;
grant select on table public.problem_interest_counts to anon, authenticated;

-- Public profile rows deliberately do not expose the unused location field.
-- No client role can read or change it until a dedicated private profile flow
-- is implemented. Display names remain editable for the Sprint interest form.
revoke all on table public.profiles from public, anon, authenticated;
grant select (
  id, username, display_name, headline, bio, skills, interests,
  created_at, updated_at, is_public
) on table public.profiles to anon, authenticated;
grant update (display_name, is_public) on table public.profiles to authenticated;

-- Trigger-only account bootstrap must not be callable as a client RPC.
revoke all on function public.handle_new_user() from public, anon, authenticated, service_role;
comment on column public.profiles.location is
  'Not exposed to browser roles; retained for a future owner-only profile settings flow.';
