-- New profiles are private by default. Existing members' visibility choices
-- are intentionally preserved.
alter table public.profiles
  alter column is_public set default false;

comment on column public.profiles.is_public is
  'Member-controlled public profile visibility. New profiles default to private; existing choices are preserved.';
