create table public.problem_interests (
  id uuid primary key default gen_random_uuid(),
  problem_key text not null check (char_length(problem_key) between 1 and 120),
  interest_type text not null check (interest_type in ('have_problem','will_build')),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (problem_key, interest_type, user_id)
);
create index problem_interests_problem_type_idx on public.problem_interests (problem_key, interest_type);
alter table public.problem_interests enable row level security;
revoke all on table public.problem_interests from public, anon;
grant select, insert, delete on table public.problem_interests to authenticated;
create policy "Users can read their own problem interests" on public.problem_interests for select to authenticated using (user_id = (select auth.uid()));
create policy "Users can register their own problem interests" on public.problem_interests for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Users can remove their own problem interests" on public.problem_interests for delete to authenticated using (user_id = (select auth.uid()));
create or replace function public.get_problem_interest_counts(p_problem_key text)
returns table (interest_type text, interest_count integer)
language sql stable security definer set search_path = ''
as $function$
  select i.interest_type, count(*)::integer from public.problem_interests i
  where i.problem_key = p_problem_key group by i.interest_type;
$function$;
revoke all on function public.get_problem_interest_counts(text) from public;
grant execute on function public.get_problem_interest_counts(text) to anon, authenticated;
