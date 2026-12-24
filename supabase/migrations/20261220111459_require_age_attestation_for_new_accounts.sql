
create or replace function public.require_precedent_age_attestation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if coalesce(new.raw_user_meta_data ->> 'age_confirmed', 'false') <> 'true'
     or coalesce(new.raw_user_meta_data ->> 'terms_version', '') <> '2026-12-20' then
    raise exception 'Precedent requires an 18+ age and terms attestation before account creation'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$function$;

revoke all on function public.require_precedent_age_attestation() from public, anon, authenticated;

drop trigger if exists precedent_require_age_attestation on auth.users;
create trigger precedent_require_age_attestation
before insert on auth.users
for each row execute function public.require_precedent_age_attestation();
