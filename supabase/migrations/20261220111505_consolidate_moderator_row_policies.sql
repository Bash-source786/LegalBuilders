
alter policy "discussions visible with repository"
on public.discussions
using (
  (
    category <> 'Moderated hidden'
    and (
      repository_id is null
      or exists (
        select 1
        from public.repositories r
        where r.id = discussions.repository_id
          and (
            r.visibility = 'public'::public.repository_visibility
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
  or private.is_precedent_moderator()
);
drop policy if exists "Moderators can inspect discussions" on public.discussions;

alter policy "repositories visible to permitted users"
on public.repositories
using (
  visibility = 'public'::public.repository_visibility
  or owner_id = (select auth.uid())
  or private.is_repository_member(id)
  or private.is_precedent_moderator()
);
drop policy if exists "Moderators can inspect repositories" on public.repositories;

alter policy "owners update repositories"
on public.repositories
using (
  owner_id = (select auth.uid())
  or private.is_precedent_moderator()
)
with check (
  owner_id = (select auth.uid())
  or private.is_precedent_moderator()
);
drop policy if exists "Moderators can hide or restore repositories" on public.repositories;
