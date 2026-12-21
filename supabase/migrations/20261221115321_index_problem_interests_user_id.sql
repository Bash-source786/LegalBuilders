-- Ensure the user foreign key is covered for owner-scoped lookups and deletes.
-- Idempotent because the index may already exist in environments that applied
-- the earlier schema migration before this advisor refresh.
create index if not exists problem_interests_user_id_idx
  on public.problem_interests (user_id);
