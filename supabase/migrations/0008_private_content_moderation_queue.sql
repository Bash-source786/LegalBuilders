create table public.moderation_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  content_type text not null check (content_type in ('problem','project')),
  content_id uuid,
  content_path text not null check (char_length(content_path) between 1 and 300),
  reason text not null check (reason in ('confidential_information','personal_information','harassment_or_abuse','spam_or_promotion','misleading_or_unsafe','copyright_or_ownership','other')),
  description text not null default '' check (char_length(description) <= 1200),
  status text not null default 'open' check (status in ('open','in_review','resolved','dismissed')),
  moderator_notes text not null default '' check (char_length(moderator_notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  resolved_at timestamptz,
  constraint moderation_reports_path_matches_type check (
    (content_type = 'problem' and content_path like '/problems/%')
    or (content_type = 'project' and content_path like '/project/%')
  )
);

create index moderation_reports_status_created_idx
  on public.moderation_reports (status, created_at desc);
create index moderation_reports_reporter_created_idx
  on public.moderation_reports (reporter_id, created_at desc);
create unique index moderation_reports_one_per_reporter_content_idx
  on public.moderation_reports (reporter_id, content_type, content_path);

alter table public.moderation_reports enable row level security;
revoke all on table public.moderation_reports from public, anon;
grant select, insert, update on public.moderation_reports to authenticated;

create policy "Authenticated users can submit moderation reports"
on public.moderation_reports
for insert
to authenticated
with check (reporter_id = (select auth.uid()));

create schema if not exists private;
create table private.precedent_moderators (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table private.precedent_moderators enable row level security;
create policy "No direct access to moderator registry"
on private.precedent_moderators
for all to public
using (false)
with check (false);

insert into private.precedent_moderators (user_id)
values ('f8417f12-db07-4ede-b028-e28c35c0c446');

create or replace function private.is_precedent_moderator()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select (select auth.uid()) is not null
    and exists (
      select 1 from private.precedent_moderators m
      where m.user_id = (select auth.uid())
    );
$function$;

revoke all on schema private from public, anon;
grant usage on schema private to authenticated;
revoke all on table private.precedent_moderators from public, anon, authenticated;
revoke all on function private.is_precedent_moderator() from public, anon;
grant execute on function private.is_precedent_moderator() to authenticated;

create policy "Moderators can read moderation reports"
on public.moderation_reports
for select
to authenticated
using ((select private.is_precedent_moderator()));

create policy "Moderators can update moderation reports"
on public.moderation_reports
for update
to authenticated
using ((select private.is_precedent_moderator()))
with check ((select private.is_precedent_moderator()));

comment on table public.moderation_reports is
  'Private moderation queue. Only designated Precedent moderators may read or update reports; authenticated users may submit reports for themselves.';
