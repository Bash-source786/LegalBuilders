-- Keep anonymous public browsing independent from the authenticated-only
-- membership helper. The helper remains unavailable to anon and PUBLIC.
drop policy if exists "repositories visible to permitted users" on public.repositories;

create policy "public repositories visible to everyone"
on public.repositories
for select
to anon
using (visibility = 'public'::public.repository_visibility);

create policy "repositories visible to permitted users"
on public.repositories
for select
to authenticated
using (
  visibility = 'public'::public.repository_visibility
  or owner_id = (select auth.uid())
  or (select private.is_repository_member(id))
);
