-- Keep the auth trigger callable by the database trigger only, not through PostgREST.
revoke all on function public.handle_new_user() from public;
revoke all on function public.handle_new_user() from anon;
revoke all on function public.handle_new_user() from authenticated;

-- Keep generated usernames within the profile column's 30-character constraint.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=public as $$
declare base_name text;
begin
 base_name:=lower(regexp_replace(coalesce(new.raw_user_meta_data->>'username',split_part(new.email,'@',1),'member'),'[^a-z0-9-]','-','g'));
 base_name:=trim(both '-' from base_name);
 if length(base_name)<3 then base_name:='member-'||substr(new.id::text,1,8); end if;
 base_name:=left(base_name,24);
 insert into public.profiles(id,username,display_name)
 values(new.id,base_name||'-'||substr(new.id::text,1,4),coalesce(new.raw_user_meta_data->>'display_name','New member'))
 on conflict(id) do nothing;
 insert into public.memberships(user_id) values(new.id) on conflict(user_id) do nothing;
 return new;
end; $$;
revoke all on function public.handle_new_user() from public;
revoke all on function public.handle_new_user() from anon;
revoke all on function public.handle_new_user() from authenticated;
