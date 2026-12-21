alter table public.sprint_waitlist
  add column if not exists notification_claimed_at timestamptz,
  add column if not exists notification_sent_at timestamptz;

create or replace function private.guard_sprint_waitlist_notification_fields()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $function$
begin
  if current_user in ('postgres', 'service_role') then
    return new;
  end if;

  if new.notification_claimed_at is distinct from old.notification_claimed_at
     or new.notification_sent_at is distinct from old.notification_sent_at then
    raise exception 'Notification delivery state is managed by the server'
      using errcode = '42501';
  end if;

  return new;
end;
$function$;

revoke all on function private.guard_sprint_waitlist_notification_fields() from public, anon, authenticated, service_role;

drop trigger if exists guard_sprint_waitlist_notification_fields on public.sprint_waitlist;
create trigger guard_sprint_waitlist_notification_fields
before update on public.sprint_waitlist
for each row execute function private.guard_sprint_waitlist_notification_fields();

create or replace function public.claim_sprint_notification()
returns table(role text, problem_interest text)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  return query
  update public.sprint_waitlist as entry
  set notification_claimed_at = now()
  where entry.user_id = v_user_id
    and entry.consent_to_contact = true
    and entry.notification_sent_at is null
    and (
      entry.notification_claimed_at is null
      or entry.notification_claimed_at < now() - interval '5 minutes'
    )
  returning entry.role, entry.problem_interest;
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

  update public.sprint_waitlist
  set notification_sent_at = case when p_sent then now() else null end,
      notification_claimed_at = null
  where user_id = v_user_id
    and notification_claimed_at is not null
    and notification_sent_at is null;

  get diagnostics v_updated = row_count;
  return v_updated = 1;
end;
$function$;

revoke all on function public.claim_sprint_notification() from public, anon;
revoke all on function public.complete_sprint_notification(boolean) from public, anon;
grant execute on function public.claim_sprint_notification() to authenticated;
grant execute on function public.complete_sprint_notification(boolean) to authenticated;

comment on function public.claim_sprint_notification() is
  'Atomically claims one Sprint notification for the authenticated user; claims expire after five minutes.';
comment on function public.complete_sprint_notification(boolean) is
  'Marks the authenticated user notification as sent or releases the claim after a failed delivery.';
