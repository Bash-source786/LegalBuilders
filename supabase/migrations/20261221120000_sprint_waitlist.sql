create table public.sprint_waitlist (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (char_length(role) between 2 and 80),
  problem_interest text not null check (char_length(problem_interest) between 2 and 160),
  consent_to_contact boolean not null default false check (consent_to_contact = true),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.sprint_waitlist enable row level security;
revoke all on table public.sprint_waitlist from public, anon;
grant select, insert, update, delete on table public.sprint_waitlist to authenticated;
create policy "Users can read their own Sprint interest"
on public.sprint_waitlist for select to authenticated
using (user_id = (select auth.uid()));
create policy "Users can register their own Sprint interest"
on public.sprint_waitlist for insert to authenticated
with check (user_id = (select auth.uid()) and consent_to_contact = true);
create policy "Users can update their own Sprint interest"
on public.sprint_waitlist for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()) and consent_to_contact = true);
create policy "Users can withdraw their own Sprint interest"
on public.sprint_waitlist for delete to authenticated
using (user_id = (select auth.uid()));
