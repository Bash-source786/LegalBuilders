-- Bound per-user cloud storage growth. The advisory lock makes the
-- count-and-insert limit safe when a user submits concurrent create requests.
create or replace function public.enforce_studio_project_limit()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_count integer;
begin
  if new.owner_id is distinct from (select auth.uid()) then
    raise exception 'Studio project owner must match the signed-in user'
      using errcode = '42501';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(new.owner_id::text, 0));

  select count(*) into v_count
  from public.studio_projects
  where owner_id = new.owner_id;

  if v_count >= 20 then
    raise exception 'Studio project limit reached'
      using errcode = 'P0001';
  end if;

  return new;
end;
$function$;

revoke all on function public.enforce_studio_project_limit() from public, anon, authenticated, service_role;
drop trigger if exists enforce_studio_project_limit_before_insert on public.studio_projects;
create trigger enforce_studio_project_limit_before_insert
before insert on public.studio_projects
for each row execute function public.enforce_studio_project_limit();

comment on function public.enforce_studio_project_limit() is
  'Limits each authenticated Precedent user to 20 cloud Studio projects.';
