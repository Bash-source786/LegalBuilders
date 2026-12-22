-- Public visitors must be able to read public discussions without private-schema privileges.
-- Keep moderator visibility as a separate authenticated-only policy.

drop policy if exists "discussions visible with repository" on public.discussions;

create policy "public discussions visible with repository"
on public.discussions
for select
to anon
using (
  category <> 'Moderated hidden'
  and (
    repository_id is null
    or exists (
      select 1
      from public.repositories r
      where r.id = discussions.repository_id
        and r.visibility = 'public'
    )
  )
);

create policy "permitted discussions visible with repository"
on public.discussions
for select
to authenticated
using (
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
);

create policy "moderators can view all discussions"
on public.discussions
for select
to authenticated
using ((select private.is_precedent_moderator()));
