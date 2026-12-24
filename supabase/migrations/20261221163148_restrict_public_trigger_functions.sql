-- These functions are trigger entry points, not RPCs. Keep direct execution
-- restricted while leaving their already-created triggers operational.
revoke all on function private.refresh_problem_interest_counts() from public, anon, authenticated, service_role;
revoke all on function public.touch_studio_project_updated_at() from public, anon, authenticated, service_role;
