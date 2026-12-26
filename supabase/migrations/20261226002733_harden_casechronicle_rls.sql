-- Defence in depth for private CaseChronicle records.
-- FORCE ROW LEVEL SECURITY also subjects the table owner to its policies
-- (roles with BYPASSRLS, such as Supabase service_role, still bypass RLS).
ALTER TABLE public.case_matters FORCE ROW LEVEL SECURITY;
ALTER TABLE public.case_events FORCE ROW LEVEL SECURITY;

-- An event's creator identity is immutable from the authenticated client.
-- CaseChronicle is single-owner, so the matter owner must also be its creator.
DROP POLICY IF EXISTS "matter owners update events" ON public.case_events;
CREATE POLICY "matter owners update events"
ON public.case_events
FOR UPDATE
TO authenticated
USING (
  created_by = (SELECT auth.uid())
  AND EXISTS (
    SELECT 1
    FROM public.case_matters m
    WHERE m.id = case_events.matter_id
      AND m.owner_id = (SELECT auth.uid())
  )
)
WITH CHECK (
  created_by = (SELECT auth.uid())
  AND EXISTS (
    SELECT 1
    FROM public.case_matters m
    WHERE m.id = case_events.matter_id
      AND m.owner_id = (SELECT auth.uid())
  )
);
