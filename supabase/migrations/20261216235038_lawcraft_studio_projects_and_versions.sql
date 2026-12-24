create table if not exists public.studio_projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'Untitled project' check (char_length(name) between 1 and 100),
  description text not null default '' check (char_length(description) <= 2000),
  files jsonb not null default '[]'::jsonb check (jsonb_typeof(files) = 'array' and octet_length(files::text) <= 500000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists studio_projects_owner_updated_idx on public.studio_projects(owner_id, updated_at desc);
alter table public.studio_projects enable row level security;
drop policy if exists "Owners can read their studio projects" on public.studio_projects;
create policy "Owners can read their studio projects" on public.studio_projects for select to authenticated using ((select auth.uid()) = owner_id);
drop policy if exists "Owners can create their studio projects" on public.studio_projects;
create policy "Owners can create their studio projects" on public.studio_projects for insert to authenticated with check ((select auth.uid()) = owner_id);
drop policy if exists "Owners can update their studio projects" on public.studio_projects;
create policy "Owners can update their studio projects" on public.studio_projects for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
drop policy if exists "Owners can delete their studio projects" on public.studio_projects;
create policy "Owners can delete their studio projects" on public.studio_projects for delete to authenticated using ((select auth.uid()) = owner_id);
grant select, insert, update, delete on public.studio_projects to authenticated;

create table if not exists public.studio_project_versions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.studio_projects(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  files jsonb not null check (jsonb_typeof(files) = 'array' and octet_length(files::text) <= 500000),
  created_at timestamptz not null default now()
);
create index if not exists studio_project_versions_project_created_idx on public.studio_project_versions(project_id, created_at desc);
alter table public.studio_project_versions enable row level security;
drop policy if exists "Owners can read their project versions" on public.studio_project_versions;
create policy "Owners can read their project versions" on public.studio_project_versions for select to authenticated using ((select auth.uid()) = owner_id and exists (select 1 from public.studio_projects p where p.id = project_id and p.owner_id = (select auth.uid())));
drop policy if exists "Owners can create their project versions" on public.studio_project_versions;
create policy "Owners can create their project versions" on public.studio_project_versions for insert to authenticated with check ((select auth.uid()) = owner_id and exists (select 1 from public.studio_projects p where p.id = project_id and p.owner_id = (select auth.uid())));
grant select, insert on public.studio_project_versions to authenticated;

create or replace function public.touch_studio_project_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists studio_projects_touch_updated_at on public.studio_projects;
create trigger studio_projects_touch_updated_at before update on public.studio_projects for each row execute function public.touch_studio_project_updated_at();