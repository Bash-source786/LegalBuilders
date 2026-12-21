\set ON_ERROR_STOP on
DO $$ BEGIN CREATE ROLE anon NOLOGIN; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE ROLE authenticated NOLOGIN; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE ROLE service_role NOLOGIN BYPASSRLS; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

create schema if not exists auth;
create schema if not exists private;
grant usage on schema public, auth to anon, authenticated, service_role;
grant usage on schema private to postgres, service_role;

create table auth.users (id uuid primary key);
create or replace function auth.uid()
returns uuid
language sql
stable
as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant execute on function auth.uid() to public;

create table public.profiles (
  id uuid primary key,
  username text,
  display_name text,
  headline text,
  bio text,
  skills text[],
  interests text[],
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  is_public boolean default true,
  location text
);
create table public.repositories (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid,
  name text,
  visibility text
);
create table public.issues (
  id uuid primary key default gen_random_uuid(),
  author_id uuid,
  repository_id uuid,
  title text,
  description text,
  created_at timestamptz default now()
);
create table public.discussions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid,
  repository_id uuid,
  category text,
  title text,
  content text,
  created_at timestamptz default now()
);
create table public.contributions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid,
  repository_id uuid,
  reviewer_id uuid,
  status text,
  description text,
  created_at timestamptz default now()
);
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  author_id uuid,
  discussion_id uuid,
  body text
);
create table public.repository_members (
  id uuid primary key default gen_random_uuid(),
  repository_id uuid,
  user_id uuid,
  role text
);
create table public.repository_stars (
  id uuid primary key default gen_random_uuid(),
  repository_id uuid,
  user_id uuid
);
create table public.repository_bookmarks (
  id uuid primary key default gen_random_uuid(),
  repository_id uuid,
  user_id uuid
);
create table public.memberships (
  user_id uuid primary key,
  role text
);
create table public.moderation_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid,
  content_path text,
  reason text,
  status text
);
create table public.problem_interests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  problem_key text
);
create table public.problem_interest_counts (
  problem_key text primary key,
  interest_count bigint default 0
);
create table public.case_matters (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid,
  title text
);
create table public.case_events (
  id uuid primary key default gen_random_uuid(),
  matter_id uuid,
  owner_id uuid,
  event_date date,
  title text
);
create table public.studio_projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null,
  name text not null,
  files jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.studio_project_versions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.studio_projects(id) on delete cascade,
  owner_id uuid not null,
  name text not null,
  files jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table public.sprint_waitlist (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null,
  problem_interest text not null,
  consent_to_contact boolean not null default false,
  created_at timestamptz default now()
);
create or replace function private.refresh_problem_interest_counts()
returns trigger language plpgsql as $fn$ begin return null; end $fn$;
create or replace function private.is_precedent_moderator()
returns boolean language sql stable as $$ select false $$;
grant execute on function private.is_precedent_moderator() to authenticated;
create or replace function public.handle_new_user()
returns trigger language plpgsql as $$ begin return new; end $$;
create or replace function public.touch_studio_project_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at=now(); return new; end $$;

alter table public.profiles enable row level security;
alter table public.repositories enable row level security;
alter table public.issues enable row level security;
alter table public.discussions enable row level security;
alter table public.contributions enable row level security;
alter table public.comments enable row level security;
alter table public.repository_members enable row level security;
alter table public.repository_stars enable row level security;
alter table public.repository_bookmarks enable row level security;
alter table public.memberships enable row level security;
alter table public.moderation_reports enable row level security;
alter table public.problem_interests enable row level security;
alter table public.problem_interest_counts enable row level security;
alter table public.case_matters enable row level security;
alter table public.case_events enable row level security;
alter table public.studio_projects enable row level security;
alter table public.studio_project_versions enable row level security;
alter table public.sprint_waitlist enable row level security;

create policy profile_public_read on public.profiles for select to anon, authenticated using (is_public or id=(select auth.uid()));
create policy profile_owner_update on public.profiles for update to authenticated using (id=(select auth.uid())) with check (id=(select auth.uid()));
create policy issue_owner_all on public.issues for all to authenticated using (author_id=(select auth.uid())) with check (author_id=(select auth.uid()));
create policy contribution_owner_all on public.contributions for all to authenticated using (author_id=(select auth.uid())) with check (author_id=(select auth.uid()));
create policy studio_project_owner_all on public.studio_projects for all to authenticated using (owner_id=(select auth.uid())) with check (owner_id=(select auth.uid()));
create policy studio_version_owner_read on public.studio_project_versions for select to authenticated using (owner_id=(select auth.uid()) and exists(select 1 from public.studio_projects p where p.id=project_id and p.owner_id=(select auth.uid())));
create policy studio_version_owner_insert on public.studio_project_versions for insert to authenticated with check (owner_id=(select auth.uid()) and exists(select 1 from public.studio_projects p where p.id=project_id and p.owner_id=(select auth.uid())));
create policy sprint_waitlist_owner_all on public.sprint_waitlist for all to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));

create trigger touch_studio_project_updated_at
before update on public.studio_projects
for each row execute function public.touch_studio_project_updated_at();
