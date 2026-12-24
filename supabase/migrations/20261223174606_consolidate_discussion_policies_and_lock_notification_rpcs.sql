-- Consolidate the authenticated discussion SELECT policy and retire unused
-- SECURITY DEFINER notification RPCs from the public Data API.

drop policy if exists "moderators can view all discussions" on public.discussions;
drop policy if exists "permitted discussions visible with repository" on public.discussions;

create policy "permitted discussions visible with repository"
on public.discussions
for select
to authenticated
using (
  (select private.is_precedent_moderator())
  or (
    category <> 'Moderated hidden'
    and (
      repository_id is null
      or exists (
        select 1
        from public.repositories r
        where r.id = discussions.repository_id
          and (
            r.visibility = 'public'
            or r.owner_id = (select auth.uid())
            or exists (
              select 1
              from public.repository_members rm
              where rm.repository_id = r.id
                and rm.user_id = (select auth.uid())
            )
          )
      )
    )
  )
);

-- These two queue-management RPCs are not called by the current application.
-- They expose privileged writes through SECURITY DEFINER and are not needed
-- by authenticated clients. Keep the function definitions for controlled
-- future migration, but remove every API execution grant.
revoke all on function public.claim_sprint_notification() from public, anon, authenticated;
revoke all on function public.complete_sprint_notification(boolean) from public, anon, authenticated;
