create table if not exists private.sprint_notification_history (
  user_id uuid primary key references auth.users(id) on delete cascade,
  claimed_at timestamptz,
  sent_at timestamptz,
  constraint sprint_notification_history_state_check
    check (sent_at is null or claimed_at is null)
);

alter table private.sprint_notification_history enable row level security;
revoke all on table private.sprint_notification_history from public, anon, authenticated, service_role;

insert into private.sprint_notification_history(user_id, claimed_at, sent_at)
select user_id, notification_claimed_at, notification_sent_at
from public.sprint_waitlist
where notification_claimed_at is not null or notification_sent_at is not null
on conflict (user_id) do update
set claimed_at = excluded.claimed_at,
    sent_at = excluded.sent_at;

drop trigger if exists guard_sprint_waitlist_notification_fields on public.sprint_waitlist;
drop function if exists private.guard_sprint_waitlist_notification_fields();

alter table public.sprint_waitlist
  drop column if exists notification_claimed_at,
  drop column if exists notification_sent_at;

create or replace function public.claim_sprint_notification()
returns table(role text, problem_interest text)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid := auth.uid();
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

create or replace function public.complete_sprint_notification(p_sent boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid := auth.uid();
  v_updated integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  update private.sprint_notification_history
  set sent_at = case when p_sent then now() else null end,
      claimed_at = null
  where user_id = v_user_id
    and claimed_at is not null
    and sent_at is null;

  get diagnostics v_updated = row_count;
  return v_updated = 1;
end;
$function$;

revoke all on function public.claim_sprint_notification() from public, anon;
revoke all on function public.complete_sprint_notification(boolean) from public, anon;
grant execute on function public.claim_sprint_notification() to authenticated;
grant execute on function public.complete_sprint_notification(boolean) to authenticated;

comment on table private.sprint_notification_history is
  'Private durable delivery state; survives deletion and re-registration of a Sprint waitlist row.';
comment on function public.claim_sprint_notification() is
  'Atomically claims one Sprint notification per account; claims expire after five minutes.';
comment on function public.complete_sprint_notification(boolean) is
  'Marks the account notification as sent or releases the claim after a failed delivery.';
