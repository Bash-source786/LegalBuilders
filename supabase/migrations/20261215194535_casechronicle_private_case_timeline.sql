-- CaseChronicle: private-by-default matter chronologies.
alter table public.repositories alter column owner_id drop not null;

create table public.case_matters (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references public.profiles(id) on delete cascade,
 title text not null check (length(title) between 2 and 160),
 reference text,
 jurisdiction text not null default 'England & Wales',
 matter_type text not null default 'General',
 notes text not null default '',
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.case_events (
 id uuid primary key default gen_random_uuid(),
 matter_id uuid not null references public.case_matters(id) on delete cascade,
 event_date date not null,
 title text not null check (length(title) between 2 and 200),
 detail text not null default '',
 source_reference text not null default '',
 page_reference text not null default '',
 status text not null default 'unverified' check (status in ('unverified','verified','disputed')),
 created_by uuid not null references public.profiles(id),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index case_matters_owner_updated_idx on public.case_matters(owner_id,updated_at desc);
create index case_events_matter_date_idx on public.case_events(matter_id,event_date,id);
alter table public.case_matters enable row level security;
alter table public.case_events enable row level security;
create policy "owners read their matters" on public.case_matters for select to authenticated using(owner_id=(select auth.uid()));
create policy "users create own matters" on public.case_matters for insert to authenticated with check(owner_id=(select auth.uid()));
create policy "owners update their matters" on public.case_matters for update to authenticated using(owner_id=(select auth.uid())) with check(owner_id=(select auth.uid()));
create policy "owners delete their matters" on public.case_matters for delete to authenticated using(owner_id=(select auth.uid()));
create policy "events visible to matter owner" on public.case_events for select to authenticated using(exists(select 1 from public.case_matters m where m.id=matter_id and m.owner_id=(select auth.uid())));
create policy "matter owners add events" on public.case_events for insert to authenticated with check(created_by=(select auth.uid()) and exists(select 1 from public.case_matters m where m.id=matter_id and m.owner_id=(select auth.uid())));
create policy "matter owners update events" on public.case_events for update to authenticated using(exists(select 1 from public.case_matters m where m.id=matter_id and m.owner_id=(select auth.uid()))) with check(exists(select 1 from public.case_matters m where m.id=matter_id and m.owner_id=(select auth.uid())));
create policy "matter owners delete events" on public.case_events for delete to authenticated using(exists(select 1 from public.case_matters m where m.id=matter_id and m.owner_id=(select auth.uid())));

-- A public, community-owned starter project appears in Explore without exposing case data.
insert into public.repositories(owner_id,slug,name,description,legal_area,project_type,visibility,readme,contribution_guidelines)
values(null,'casechronicle','CaseChronicle','A private-by-default case chronology and evidence reference workspace. Build a dated, source-linked timeline, flag disputed facts and export a clean chronology.','Legal operations','Working tool','public',
'# CaseChronicle

A focused workspace for building reliable, source-linked case chronologies.

## What it does
- Keep matter notes and chronologies in a private workspace.
- Add dated events with document/source and page references.
- Mark facts as unverified, verified or disputed.
- Sort events chronologically and export a CSV for review.

## Important
This is an organisational aid, not legal advice or an automated assessment of evidence. Verify every date, source and page reference yourself. Do not upload documents or identifying information to this public repository. Matter data is stored separately and is private to its owner.',
'Anyone can contribute improvements, tests, documentation and feature ideas. Never submit real client information, privileged material or confidential case facts.')
on conflict do nothing;
