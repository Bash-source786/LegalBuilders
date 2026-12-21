\set ON_ERROR_STOP on

insert into auth.users(id) values ('11111111-1111-4111-8111-111111111111');

set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', false);

insert into public.sprint_waitlist(user_id, role, problem_interest, consent_to_contact)
values (auth.uid(), 'lawyer', 'commercial law', true);

do $$
declare
  claimed_role text;
  claimed_interest text;
begin
  select role, problem_interest into claimed_role, claimed_interest
  from public.claim_sprint_notification();
  if claimed_role is distinct from 'lawyer' or claimed_interest is distinct from 'commercial law' then
    raise exception 'Sprint notification claim did not return the consenting user row';
  end if;
  if public.complete_sprint_notification() is distinct from true then
    raise exception 'Sprint notification completion did not mark the claim as sent';
  end if;
  if exists (select 1 from public.claim_sprint_notification()) then
    raise exception 'A completed notification was claimable again';
  end if;
end $$;

do $$
declare
  i integer;
  v_project_id uuid;
  actual_count integer;
begin
  for i in 1..20 loop
    insert into public.studio_projects(owner_id, name, files)
    values (auth.uid(), 'Project ' || i, '{}'::jsonb);
  end loop;

  begin
    insert into public.studio_projects(owner_id, name, files)
    values (auth.uid(), 'Project 21', '{}'::jsonb);
    raise exception 'Expected the Studio project limit to reject project 21';
  exception when others then
    if sqlerrm <> 'Studio project limit reached' then
      raise;
    end if;
  end;

  select id into v_project_id
  from public.studio_projects
  order by created_at
  limit 1;

  insert into public.studio_project_versions(project_id, owner_id, name, files, created_at)
  select v_project_id, auth.uid(), 'Version ' || n, '{}'::jsonb, now() + (n || ' seconds')::interval
  from generate_series(1, 21) as gs(n);

  select count(*) into actual_count
  from public.studio_project_versions
  where project_id = v_project_id;

  if actual_count <> 20 then
    raise exception 'Studio version retention expected 20 rows, received %', actual_count;
  end if;
end $$;

do $$
declare
  issue_id uuid;
  contribution_id uuid;
  other_user uuid := '22222222-2222-4222-8222-222222222222';
begin
  insert into public.issues(author_id, title, description)
  values (auth.uid(), 'Allowed issue', 'Initial content')
  returning id into issue_id;
  update public.issues set title = 'Updated issue' where id = issue_id;
  begin
    update public.issues set author_id = other_user where id = issue_id;
    raise exception 'Expected issue ownership update to be rejected';
  exception when sqlstate '42501' then
    null;
  end;

  insert into public.contributions(author_id, status, description)
  values (auth.uid(), 'pending', 'Initial contribution')
  returning id into contribution_id;
  update public.contributions set description = 'Updated description' where id = contribution_id;
  begin
    update public.contributions set status = 'approved' where id = contribution_id;
    raise exception 'Expected author status update to be rejected';
  exception when sqlstate '42501' then
    null;
  end;
end $$;

reset role;
select set_config('request.jwt.claim.sub', '', false);

do $$
begin
  if has_column_privilege('anon', 'public.profiles', 'location', 'SELECT') then
    raise exception 'Anonymous users can read private profile location';
  end if;
  if has_column_privilege('authenticated', 'public.profiles', 'location', 'SELECT') then
    raise exception 'Authenticated users can read private profile location';
  end if;
  if not has_column_privilege('anon', 'public.profiles', 'display_name', 'SELECT') then
    raise exception 'Public profile display names must remain readable';
  end if;
  if not has_column_privilege('authenticated', 'public.profiles', 'display_name', 'UPDATE') then
    raise exception 'Authenticated users must be able to update their display name';
  end if;
  if has_table_privilege('anon', 'public.profiles', 'TRUNCATE') then
    raise exception 'Anonymous role has TRUNCATE on profiles';
  end if;
  if has_table_privilege('anon', 'public.case_matters', 'SELECT') then
    raise exception 'Anonymous role can read private case matters';
  end if;
  if not has_table_privilege('authenticated', 'public.case_matters', 'SELECT') then
    raise exception 'Authenticated role should retain case matter access';
  end if;
  if not has_table_privilege('anon', 'public.problem_interest_counts', 'SELECT') then
    raise exception 'Public problem-interest totals should remain readable';
  end if;
  if has_table_privilege('anon', 'public.problem_interest_counts', 'INSERT') then
    raise exception 'Anonymous role can write aggregate interest totals';
  end if;
  if has_function_privilege('authenticated', 'public.handle_new_user()', 'EXECUTE') then
    raise exception 'Client roles can directly execute the auth trigger function';
  end if;
  if exists (
    select 1 from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in ('claim_sprint_notification', 'complete_sprint_notification')
      and p.prosecdef
  ) then
    raise exception 'Sprint notification RPCs must not be SECURITY DEFINER';
  end if;
  if to_regprocedure('public.complete_sprint_notification(boolean)') is not null then
    raise exception 'Replayable boolean notification completion function still exists';
  end if;
  if has_function_privilege('anon', 'public.claim_sprint_notification()', 'EXECUTE') then
    raise exception 'Anonymous role can claim Sprint notifications';
  end if;
  if has_function_privilege('anon', 'public.complete_sprint_notification()', 'EXECUTE') then
    raise exception 'Anonymous role can complete Sprint notifications';
  end if;
end $$;

select 'Precedent database migration tests passed.' as result;
