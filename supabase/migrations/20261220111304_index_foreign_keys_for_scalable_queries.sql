
create index if not exists case_events_created_by_idx on public.case_events (created_by);
create index if not exists comments_author_id_idx on public.comments (author_id);
create index if not exists comments_contribution_id_idx on public.comments (contribution_id);
create index if not exists comments_discussion_id_idx on public.comments (discussion_id);
create index if not exists comments_issue_id_idx on public.comments (issue_id);
create index if not exists contributions_author_id_idx on public.contributions (author_id);
create index if not exists contributions_reviewer_id_idx on public.contributions (reviewer_id);
create index if not exists discussions_author_id_idx on public.discussions (author_id);
create index if not exists discussions_repository_id_idx on public.discussions (repository_id);
create index if not exists issues_author_id_idx on public.issues (author_id);
create index if not exists moderation_reports_hidden_by_idx on public.moderation_reports (hidden_by);
create index if not exists repository_bookmarks_user_id_idx on public.repository_bookmarks (user_id);
create index if not exists repository_members_user_id_idx on public.repository_members (user_id);
create index if not exists repository_stars_user_id_idx on public.repository_stars (user_id);
create index if not exists studio_project_versions_owner_id_idx on public.studio_project_versions (owner_id);
