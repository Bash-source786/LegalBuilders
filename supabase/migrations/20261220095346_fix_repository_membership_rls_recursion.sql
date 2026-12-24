
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.is_repository_member(p_repository_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.repository_members rm
    where rm.repository_id = p_repository_id
      and rm.user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_repository_member(uuid) from public, anon;
grant execute on function private.is_repository_member(uuid) to authenticated;

drop policy if exists "repositories visible to permitted users" on public.repositories;
create policy "repositories visible to permitted users"
on public.repositories
for select
to public
using (
  visibility = 'public'::public.repository_visibility
  or owner_id = (select auth.uid())
  or (select private.is_repository_member(id))
);

-- The helper above reads membership rows outside their RLS policy, so this
-- membership policy can safely check the parent repository without recursion.
drop policy if exists "repository members visible to permitted users" on public.repository_members;
create policy "repository members visible to permitted users"
on public.repository_members
for select
to public
using (
  user_id = (select auth.uid())
  or exists (
    select 1
    from public.repositories r
    where r.id = repository_members.repository_id
      and (
        r.visibility = 'public'::public.repository_visibility
        or r.owner_id = (select auth.uid())
      )
  )
);
