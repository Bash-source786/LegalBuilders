-- Hide comments whenever their parent discussion is moderated-hidden.
-- Moderators retain read access for review; ordinary members cannot read or add comments.

drop policy if exists "comments visible with parent object" on public.comments;

create policy "comments visible with parent object"
on public.comments
for select
to authenticated
using (
  (
    issue_id is not null
    and exists (
      select 1
      from public.issues i
      join public.repositories r on r.id = i.repository_id
      where i.id = comments.issue_id
        and (
          r.visibility = 'public'
          or r.owner_id = (select auth.uid())
          or exists (
            select 1 from public.repository_members rm
            where rm.repository_id = r.id and rm.user_id = (select auth.uid())
          )
        )
    )
  )
  or (
    contribution_id is not null
    and exists (
      select 1
      from public.contributions c
      join public.repositories r on r.id = c.repository_id
      where c.id = comments.contribution_id
        and (
          r.visibility = 'public'
          or r.owner_id = (select auth.uid())
          or exists (
            select 1 from public.repository_members rm
            where rm.repository_id = r.id and rm.user_id = (select auth.uid())
          )
        )
    )
  )
  or (
    discussion_id is not null
    and exists (
      select 1
      from public.discussions d
      left join public.repositories r on r.id = d.repository_id
      where d.id = comments.discussion_id
        and (
          (d.category <> 'Moderated hidden' and (
            d.repository_id is null
            or r.visibility = 'public'
            or r.owner_id = (select auth.uid())
            or exists (
              select 1 from public.repository_members rm
              where rm.repository_id = r.id and rm.user_id = (select auth.uid())
            )
          ))
          or (select private.is_precedent_moderator())
        )
    )
  )
);

drop policy if exists "users comment on accessible objects" on public.comments;

create policy "users comment on accessible objects"
on public.comments
for insert
to authenticated
with check (
  author_id = (select auth.uid())
  and (
    (
      issue_id is not null
      and exists (
        select 1
        from public.issues i
        join public.repositories r on r.id = i.repository_id
        where i.id = comments.issue_id
          and (
            r.visibility = 'public'
            or r.owner_id = (select auth.uid())
            or exists (
              select 1 from public.repository_members rm
              where rm.repository_id = r.id and rm.user_id = (select auth.uid())
            )
          )
      )
    )
    or (
      contribution_id is not null
      and exists (
        select 1
        from public.contributions c
        join public.repositories r on r.id = c.repository_id
        where c.id = comments.contribution_id
          and (
            r.visibility = 'public'
            or r.owner_id = (select auth.uid())
            or exists (
              select 1 from public.repository_members rm
              where rm.repository_id = r.id and rm.user_id = (select auth.uid())
            )
          )
      )
    )
    or (
      discussion_id is not null
      and exists (
        select 1
        from public.discussions d
        left join public.repositories r on r.id = d.repository_id
        where d.id = comments.discussion_id
          and d.category <> 'Moderated hidden'
          and (
            d.repository_id is null
            or r.visibility = 'public'
            or r.owner_id = (select auth.uid())
            or exists (
              select 1 from public.repository_members rm
              where rm.repository_id = r.id and rm.user_id = (select auth.uid())
            )
          )
      )
    )
  )
);
