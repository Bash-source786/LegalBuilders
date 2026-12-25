-- A server-side registration gate. The client flag only controls the UI;
-- this trigger also blocks direct calls to Supabase Auth signUp().
create table if not exists public.platform_settings (
  singleton boolean primary key default true check (singleton),
  registration_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.platform_settings enable row level security;
revoke all on table public.platform_settings from public, anon, authenticated;
grant select, update on table public.platform_settings to service_role;

insert into public.platform_settings(singleton, registration_enabled)
values (true, false)
on conflict (singleton) do update
set registration_enabled = false, updated_at = now();

create or replace function public.require_precedent_registration_enabled()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if not exists (
    select 1
    from public.platform_settings
    where singleton is true
      and registration_enabled is true
  ) then
    raise exception 'Precedent registration is currently closed'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$function$;

revoke all on function public.require_precedent_registration_enabled() from public, anon, authenticated;

drop trigger if exists precedent_require_registration_enabled on auth.users;
create trigger precedent_require_registration_enabled
before insert on auth.users
for each row execute function public.require_precedent_registration_enabled();
