alter table public.moderation_reports
  add column content_hidden boolean not null default false,
  add column hidden_at timestamptz,
  add column hidden_by uuid references auth.users(id) on delete set null;

grant select, update on public.discussions to authenticated;
grant select, update on public.repositories to authenticated;

drop policy "discussions visible with repository" on public.discussions;
create policy "discussions visible with repository"
on public.discussions
for select
to public
using (
  category <> 'Moderated hidden'
  and (
    repository_id is null
    or exists (
      select 1 from public.repositories r
      where r.id = discussions.repository_id
        and (
          r.visibility = 'public'
          or r.owner_id = (select auth.uid())
          or exists (
            select 1 from public.repository_members rm
            where rm.repository_id = r.id
              and rm.user_id = (select auth.uid())
          )
        )
    )
  )
);

create policy "Moderators can inspect discussions"
on public.discussions
for select
to authenticated
using ((select private.is_precedent_moderator()));

create policy "Moderators can hide or restore discussions"
on public.discussions
for update
to authenticated
using ((select private.is_precedent_moderator()))
with check ((select private.is_precedent_moderator()));

create policy "Moderators can inspect repositories"
on public.repositories
for select
to authenticated
using ((select private.is_precedent_moderator()));

create policy "Moderators can hide or restore repositories"
on public.repositories
for update
to authenticated
using ((select private.is_precedent_moderator()))
with check ((select private.is_precedent_moderator()));
