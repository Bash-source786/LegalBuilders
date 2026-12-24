-- Avoid duplicate SELECT policies caused by FOR ALL policies.
drop policy if exists "repository owners manage members" on public.repository_members;
create policy "repository owners add members" on public.repository_members
for insert to authenticated with check (
 exists(select 1 from public.repositories r where r.id=repository_id and r.owner_id=(select auth.uid()))
);
create policy "repository owners update members" on public.repository_members
for update to authenticated using (
 exists(select 1 from public.repositories r where r.id=repository_id and r.owner_id=(select auth.uid()))
) with check (
 exists(select 1 from public.repositories r where r.id=repository_id and r.owner_id=(select auth.uid()))
);
create policy "repository owners remove members" on public.repository_members
for delete to authenticated using (
 exists(select 1 from public.repositories r where r.id=repository_id and r.owner_id=(select auth.uid()))
);

drop policy if exists "users manage own stars" on public.repository_stars;
create policy "users add own stars" on public.repository_stars
for insert to authenticated with check (user_id=(select auth.uid()));
create policy "users remove own stars" on public.repository_stars
for delete to authenticated using (user_id=(select auth.uid()));

drop policy if exists "users manage own bookmarks" on public.repository_bookmarks;
create policy "users add own bookmarks" on public.repository_bookmarks
for insert to authenticated with check (user_id=(select auth.uid()));
create policy "users remove own bookmarks" on public.repository_bookmarks
for delete to authenticated using (user_id=(select auth.uid()));

-- Evaluate auth.uid() once per statement rather than once per row.
do $$
declare p record; roles_sql text; policy_sql text;
begin
 for p in
  select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
  from pg_policies where schemaname='public'
 loop
  select string_agg(quote_ident(role_name), ', ')
    into roles_sql
    from unnest(p.roles) as role_name;
  policy_sql := format(
    'create policy %I on %I.%I as %s for %s to %s',
    p.policyname, p.schemaname, p.tablename, p.permissive, p.cmd, roles_sql
  );
  if p.qual is not null then
    policy_sql := policy_sql || format(' using (%s)', replace(p.qual, 'auth.uid()', '(select auth.uid())'));
  end if;
  if p.with_check is not null then
    policy_sql := policy_sql || format(' with check (%s)', replace(p.with_check, 'auth.uid()', '(select auth.uid())'));
  end if;
  execute format('drop policy %I on %I.%I', p.policyname, p.schemaname, p.tablename);
  execute policy_sql;
 end loop;
end $$;
