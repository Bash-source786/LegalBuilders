-- Give members an explicit way to hide their public portfolio profile.
alter table public.profiles
  add column if not exists is_public boolean not null default true;

drop policy if exists "profiles are viewable" on public.profiles;

create policy "Public profiles are viewable by everyone or owner"
on public.profiles
for select
to anon, authenticated
using (is_public = true or id = (select auth.uid()));
