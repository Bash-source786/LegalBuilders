-- These notification RPCs operate only on the caller's own private history row.
-- SECURITY INVOKER plus row-level security removes the need for a privileged
-- SECURITY DEFINER function in the exposed public schema.
grant usage on schema private to authenticated;
grant select, insert, update on table private.sprint_notification_history to authenticated;

drop policy if exists "Users read their own sprint notification history" on private.sprint_notification_history;
drop policy if exists "Users insert their own sprint notification history" on private.sprint_notification_history;
drop policy if exists "Users update their own sprint notification history" on private.sprint_notification_history;

create policy "Users read their own sprint notification history"
  on private.sprint_notification_history
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Users insert their own sprint notification history"
  on private.sprint_notification_history
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "Users update their own sprint notification history"
  on private.sprint_notification_history
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create or replace function public.claim_sprint_notification()
returns table(role text, problem_interest text)
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_user_id uuid := (select auth.uid());
  v_claimed_user_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  if not exists (
    select 1 from public.sprint_waitlist
    where user_id = v_user_id and consent_to_contact = true
  ) then
    return;
  end if;

  insert into private.sprint_notification_history as existing_history
    (user_id, claimed_at, sent_at)
  values
    (v_user_id, now(), null)
  on conflict (user_id) do update
    set claimed_at = now()
    where existing_history.sent_at is null
      and (
        existing_history.claimed_at is null
        or existing_history.claimed_at < now() - interval '5 minutes'
      )
  returning user_id into v_claimed_user_id;

  if v_claimed_user_id is null then
    return;
  end if;

  return query
  select entry.role, entry.problem_interest
  from public.sprint_waitlist as entry
  where entry.user_id = v_user_id and entry.consent_to_contact = true;
end;
$function$;

-- A caller may mark their own claimed notification as sent, but cannot release
-- a failed claim and repeatedly trigger founder emails. Failed claims expire.
drop function if exists public.complete_sprint_notification(boolean);
create or replace function public.complete_sprint_notification()
returns boolean
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_user_id uuid := (select auth.uid());
  v_updated integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  update private.sprint_notification_history
  set sent_at = now(),
      claimed_at = null
  where user_id = v_user_id
    and claimed_at is not null
    and sent_at is null;

  get diagnostics v_updated = row_count;
  return v_updated = 1;
end;
$function$;

revoke all on function public.claim_sprint_notification() from public, anon;
revoke all on function public.complete_sprint_notification() from public, anon;
grant execute on function public.claim_sprint_notification() to authenticated;
grant execute on function public.complete_sprint_notification() to authenticated;

comment on function public.claim_sprint_notification() is
  'Atomically claims one Sprint notification for the authenticated user; claims expire after five minutes.';
comment on function public.complete_sprint_notification() is
  'Marks the authenticated user notification as sent. Failed claims expire automatically.';
