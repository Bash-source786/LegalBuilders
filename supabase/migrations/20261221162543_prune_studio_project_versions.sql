-- Keep only the 20 restore points surfaced by Studio's history UI.
-- This runs after a valid owner insert; the private SECURITY DEFINER trigger
-- function cannot be called as a public RPC.
create or replace function private.prune_studio_project_versions()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  delete from public.studio_project_versions
  where project_id = new.project_id
    and id not in (
      select id
      from public.studio_project_versions
      where project_id = new.project_id
      order by created_at desc, id desc
      limit 20
    );
  return new;
end;
$function$;

revoke all on function private.prune_studio_project_versions() from public, anon, authenticated;

drop trigger if exists prune_studio_project_versions_after_insert on public.studio_project_versions;
create trigger prune_studio_project_versions_after_insert
after insert on public.studio_project_versions
for each row execute function private.prune_studio_project_versions();

comment on function private.prune_studio_project_versions() is
  'Retains only the newest 20 restore points for each Studio project.';
