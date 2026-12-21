-- Prevent authors from moving community records into private repositories or
-- self-approving contributions by changing workflow fields through PostgREST.
-- Authors retain control of the content they submitted; moderators retain
-- administrative control where a moderator policy grants it.

create or replace function private.guard_issue_author_updates()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $function$
begin
  if (select auth.uid()) is null
     or (select private.is_precedent_moderator()) then
    return new;
  end if;

  if new.author_id is distinct from old.author_id
     or new.repository_id is distinct from old.repository_id then
    raise exception 'Issue ownership and repository cannot be changed by its author'
      using errcode = '42501';
  end if;

  return new;
end;
$function$;

create or replace function private.guard_contribution_author_updates()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $function$
begin
  if (select auth.uid()) is null
     or (select private.is_precedent_moderator()) then
    return new;
  end if;

  if new.author_id is distinct from old.author_id
     or new.repository_id is distinct from old.repository_id
     or new.reviewer_id is distinct from old.reviewer_id
     or new.status is distinct from old.status then
    raise exception 'Contribution ownership, review assignment and status are controlled by reviewers'
      using errcode = '42501';
  end if;

  return new;
end;
$function$;

revoke all on function private.guard_issue_author_updates() from public, anon, authenticated;
revoke all on function private.guard_contribution_author_updates() from public, anon, authenticated;

drop trigger if exists guard_issue_author_updates on public.issues;
create trigger guard_issue_author_updates
before update on public.issues
for each row execute function private.guard_issue_author_updates();

drop trigger if exists guard_contribution_author_updates on public.contributions;
create trigger guard_contribution_author_updates
before update on public.contributions
for each row execute function private.guard_contribution_author_updates();

comment on function private.guard_issue_author_updates() is
  'Prevents an issue author from changing the issue author or moving it between repositories.';
comment on function private.guard_contribution_author_updates() is
  'Prevents a contribution author from changing its author, repository, reviewer or review status.';
