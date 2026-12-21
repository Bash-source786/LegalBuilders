drop function if exists public.get_problem_interest_counts(text);

create table public.problem_interest_counts (
  problem_key text not null,
  interest_type text not null check (interest_type in ('have_problem','will_build')),
  interest_count integer not null check (interest_count > 0),
  updated_at timestamptz not null default now(),
  primary key (problem_key, interest_type)
);
alter table public.problem_interest_counts enable row level security;
revoke all on table public.problem_interest_counts from public, anon;
grant select on table public.problem_interest_counts to anon, authenticated;
create policy "Problem interest aggregates are public"
on public.problem_interest_counts
for select to anon, authenticated
using (true);

create schema if not exists private;
create or replace function private.refresh_problem_interest_counts()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if tg_op = 'INSERT' then
    insert into public.problem_interest_counts (problem_key, interest_type, interest_count)
    values (new.problem_key, new.interest_type, 1)
    on conflict (problem_key, interest_type)
    do update set interest_count = public.problem_interest_counts.interest_count + 1,
                  updated_at = now();
    return new;
  elsif tg_op = 'DELETE' then
    update public.problem_interest_counts
      set interest_count = interest_count - 1, updated_at = now()
      where problem_key = old.problem_key
        and interest_type = old.interest_type
        and interest_count > 1;
    delete from public.problem_interest_counts
      where problem_key = old.problem_key
        and interest_type = old.interest_type
        and interest_count <= 1;
    return old;
  end if;
  return null;
end;
$function$;

revoke all on function private.refresh_problem_interest_counts() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.refresh_problem_interest_counts() to authenticated;

drop trigger if exists refresh_problem_interest_counts on public.problem_interests;
create trigger refresh_problem_interest_counts
after insert or delete on public.problem_interests
for each row execute function private.refresh_problem_interest_counts();
