-- Legal Builders initial schema. Review policies before production.
create extension if not exists pgcrypto;
create type public.membership_role as enum ('member','moderator','admin');
create type public.repository_visibility as enum ('public','members','private');
create type public.contribution_status as enum ('draft','open','in_review','accepted','closed');
create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 username text unique not null check (username ~ '^[a-z0-9][a-z0-9-]{2,29}$'),
 display_name text not null, headline text, bio text, location text,
 skills text[] not null default '{}', interests text[] not null default '{}',
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.memberships (
 user_id uuid primary key references public.profiles(id) on delete cascade,
 role public.membership_role not null default 'member',
 status text not null default 'active' check (status in ('invited','active','suspended')),
 joined_at timestamptz not null default now()
);
create table public.repositories (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references public.profiles(id),
 slug text not null check (slug ~ '^[a-z0-9][a-z0-9-]{1,79}$'), name text not null,
 description text not null, legal_area text not null, project_type text not null,
 visibility public.repository_visibility not null default 'public', readme text not null default '',
 contribution_guidelines text not null default '', created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(), unique(owner_id,slug)
);
create table public.repository_members (
 repository_id uuid references public.repositories(id) on delete cascade,
 user_id uuid references public.profiles(id) on delete cascade,
 role text not null default 'contributor' check (role in ('owner','maintainer','contributor','reviewer')),
 joined_at timestamptz not null default now(), primary key(repository_id,user_id)
);
create table public.issues (
 id uuid primary key default gen_random_uuid(), repository_id uuid not null references public.repositories(id) on delete cascade,
 author_id uuid not null references public.profiles(id), title text not null, body text not null default '',
 status text not null default 'open' check (status in ('open','closed')), labels text[] not null default '{}',
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.contributions (
 id uuid primary key default gen_random_uuid(), repository_id uuid not null references public.repositories(id) on delete cascade,
 author_id uuid not null references public.profiles(id), title text not null, description text not null,
 proposed_changes jsonb not null default '{}'::jsonb, status public.contribution_status not null default 'open',
 reviewer_id uuid references public.profiles(id), created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.discussions (
 id uuid primary key default gen_random_uuid(), repository_id uuid references public.repositories(id) on delete cascade,
 author_id uuid not null references public.profiles(id), title text not null, body text not null,
 category text not null default 'general', created_at timestamptz not null default now()
);
create table public.comments (
 id uuid primary key default gen_random_uuid(), author_id uuid not null references public.profiles(id),
 issue_id uuid references public.issues(id) on delete cascade,
 contribution_id uuid references public.contributions(id) on delete cascade,
 discussion_id uuid references public.discussions(id) on delete cascade, body text not null,
 created_at timestamptz not null default now(),
 check (num_nonnulls(issue_id,contribution_id,discussion_id)=1)
);
create table public.repository_stars (
 repository_id uuid references public.repositories(id) on delete cascade,
 user_id uuid references public.profiles(id) on delete cascade, created_at timestamptz not null default now(),
 primary key(repository_id,user_id)
);
create table public.repository_bookmarks (
 repository_id uuid references public.repositories(id) on delete cascade,
 user_id uuid references public.profiles(id) on delete cascade, created_at timestamptz not null default now(),
 primary key(repository_id,user_id)
);
create index repositories_area_idx on public.repositories(legal_area);
create index repositories_visibility_idx on public.repositories(visibility);
create index issues_repo_status_idx on public.issues(repository_id,status);
create index contributions_repo_status_idx on public.contributions(repository_id,status);
create index discussions_created_idx on public.discussions(created_at desc);
alter table public.profiles enable row level security;
alter table public.memberships enable row level security;
alter table public.repositories enable row level security;
alter table public.repository_members enable row level security;
alter table public.issues enable row level security;
alter table public.contributions enable row level security;
alter table public.discussions enable row level security;
alter table public.comments enable row level security;
alter table public.repository_stars enable row level security;
alter table public.repository_bookmarks enable row level security;
create policy "profiles are viewable" on public.profiles for select using (true);
create policy "users create own profile" on public.profiles for insert with check (auth.uid()=id);
create policy "users update own profile" on public.profiles for update using (auth.uid()=id) with check (auth.uid()=id);
create policy "active membership visible to self" on public.memberships for select using (auth.uid()=user_id);
create policy "repositories visible to permitted users" on public.repositories for select using (
 visibility='public' or owner_id=auth.uid() or exists(select 1 from public.repository_members rm where rm.repository_id=id and rm.user_id=auth.uid())
);
create policy "authenticated users create repositories" on public.repositories for insert to authenticated with check (owner_id=auth.uid());
create policy "owners update repositories" on public.repositories for update using (owner_id=auth.uid()) with check (owner_id=auth.uid());
create policy "owners delete repositories" on public.repositories for delete using (owner_id=auth.uid());
create policy "repository members visible to permitted users" on public.repository_members for select using (
 user_id=auth.uid() or exists(select 1 from public.repositories r where r.id=repository_id and (r.visibility='public' or r.owner_id=auth.uid()))
);
create policy "repository owners manage members" on public.repository_members for all using (
 exists(select 1 from public.repositories r where r.id=repository_id and r.owner_id=auth.uid())
) with check (exists(select 1 from public.repositories r where r.id=repository_id and r.owner_id=auth.uid()));
create policy "issues visible with repository" on public.issues for select using (
 exists(select 1 from public.repositories r where r.id=repository_id and (r.visibility='public' or r.owner_id=auth.uid()
 or exists(select 1 from public.repository_members rm where rm.repository_id=r.id and rm.user_id=auth.uid())))
);
create policy "authenticated users open issues" on public.issues for insert to authenticated with check (author_id=auth.uid());
create policy "issue authors update own issues" on public.issues for update using (author_id=auth.uid()) with check (author_id=auth.uid());
create policy "contributions visible with repository" on public.contributions for select using (
 exists(select 1 from public.repositories r where r.id=repository_id and (r.visibility='public' or r.owner_id=auth.uid()
 or exists(select 1 from public.repository_members rm where rm.repository_id=r.id and rm.user_id=auth.uid())))
);
create policy "authenticated users submit contributions" on public.contributions for insert to authenticated with check (author_id=auth.uid());
create policy "authors update own contributions" on public.contributions for update using (author_id=auth.uid()) with check (author_id=auth.uid());
create policy "discussions visible with repository" on public.discussions for select using (
 repository_id is null or exists(select 1 from public.repositories r where r.id=repository_id and (r.visibility='public' or r.owner_id=auth.uid()
 or exists(select 1 from public.repository_members rm where rm.repository_id=r.id and rm.user_id=auth.uid())))
);
create policy "authenticated users create discussions" on public.discussions for insert to authenticated with check (author_id=auth.uid());
create policy "comments visible to signed in users" on public.comments for select to authenticated using (true);
create policy "users create own comments" on public.comments for insert to authenticated with check (author_id=auth.uid());
create policy "users delete own comments" on public.comments for delete using (author_id=auth.uid());
create policy "stars visible to all" on public.repository_stars for select using (true);
create policy "users manage own stars" on public.repository_stars for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "bookmarks private to owner" on public.repository_bookmarks for select using (user_id=auth.uid());
create policy "users manage own bookmarks" on public.repository_bookmarks for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=public as $$
declare base_name text;
begin
 base_name:=lower(regexp_replace(coalesce(new.raw_user_meta_data->>'username',split_part(new.email,'@',1),'member'),'[^a-z0-9-]','-','g'));
 base_name:=trim(both '-' from base_name);
 if length(base_name)<3 then base_name:='member-'||substr(new.id::text,1,8); end if;
 insert into public.profiles(id,username,display_name)
 values(new.id,base_name||'-'||substr(new.id::text,1,4),coalesce(new.raw_user_meta_data->>'display_name','New member'))
 on conflict(id) do nothing;
 insert into public.memberships(user_id) values(new.id) on conflict(user_id) do nothing;
 return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

-- Tighten write access: a signed-in user may contribute only to a public
-- repository or one they own / belong to.
drop policy if exists "authenticated users open issues" on public.issues;
create policy "permitted users open issues" on public.issues for insert to authenticated with check (
 author_id=auth.uid() and exists (
  select 1 from public.repositories r where r.id=repository_id and (
   r.visibility='public' or r.owner_id=auth.uid() or exists(
    select 1 from public.repository_members rm where rm.repository_id=r.id and rm.user_id=auth.uid()
   )
  )
 )
);
drop policy if exists "authenticated users submit contributions" on public.contributions;
create policy "permitted users submit contributions" on public.contributions for insert to authenticated with check (
 author_id=auth.uid() and exists (
  select 1 from public.repositories r where r.id=repository_id and (
   r.visibility='public' or r.owner_id=auth.uid() or exists(
    select 1 from public.repository_members rm where rm.repository_id=r.id and rm.user_id=auth.uid()
   )
  )
 )
);
drop policy if exists "authenticated users create discussions" on public.discussions;
create policy "permitted users create discussions" on public.discussions for insert to authenticated with check (
 author_id=auth.uid() and (
  repository_id is null or exists (
   select 1 from public.repositories r where r.id=repository_id and (
    r.visibility='public' or r.owner_id=auth.uid() or exists(
     select 1 from public.repository_members rm where rm.repository_id=r.id and rm.user_id=auth.uid()
    )
   )
  )
 )
);
-- Comments inherit the visibility of their parent object. Never expose
-- comments from private/member repositories to unrelated signed-in users.
drop policy if exists "comments visible to signed in users" on public.comments;
create policy "comments visible with parent object" on public.comments for select to authenticated using (
 (issue_id is not null and exists (
  select 1 from public.issues i join public.repositories r on r.id=i.repository_id
  where i.id=issue_id and (r.visibility='public' or r.owner_id=auth.uid()
   or exists(select 1 from public.repository_members rm where rm.repository_id=r.id and rm.user_id=auth.uid()))
 )) or
 (contribution_id is not null and exists (
  select 1 from public.contributions c join public.repositories r on r.id=c.repository_id
  where c.id=contribution_id and (r.visibility='public' or r.owner_id=auth.uid()
   or exists(select 1 from public.repository_members rm where rm.repository_id=r.id and rm.user_id=auth.uid()))
 )) or
 (discussion_id is not null and exists (
  select 1 from public.discussions d left join public.repositories r on r.id=d.repository_id
  where d.id=discussion_id and (d.repository_id is null or r.visibility='public' or r.owner_id=auth.uid()
   or exists(select 1 from public.repository_members rm where rm.repository_id=r.id and rm.user_id=auth.uid()))
 ))
);
drop policy if exists "users create own comments" on public.comments;
create policy "users comment on accessible objects" on public.comments for insert to authenticated with check (
 author_id=auth.uid() and (
  (issue_id is not null and exists(select 1 from public.issues i join public.repositories r on r.id=i.repository_id
   where i.id=issue_id and (r.visibility='public' or r.owner_id=auth.uid()
    or exists(select 1 from public.repository_members rm where rm.repository_id=r.id and rm.user_id=auth.uid())))) or
  (contribution_id is not null and exists(select 1 from public.contributions c join public.repositories r on r.id=c.repository_id
   where c.id=contribution_id and (r.visibility='public' or r.owner_id=auth.uid()
    or exists(select 1 from public.repository_members rm where rm.repository_id=r.id and rm.user_id=auth.uid())))) or
  (discussion_id is not null and exists(select 1 from public.discussions d left join public.repositories r on r.id=d.repository_id
   where d.id=discussion_id and (d.repository_id is null or r.visibility='public' or r.owner_id=auth.uid()
    or exists(select 1 from public.repository_members rm where rm.repository_id=r.id and rm.user_id=auth.uid()))))
 )
);
