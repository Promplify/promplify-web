-- Eliminate Supabase Performance Advisor RLS warnings without changing authorization semantics:
-- 1) Wrap current_setting(...) directly in (select current_setting(...)) so Postgres InitPlan evaluates it once per query and Supabase Splinter recognizes the initplan wrapper.
-- 2) Consolidate duplicate permissive SELECT/UPDATE policies on public.prompt_shares for authenticated callers.

-- public.prompt_shares: consolidate SELECT policies (owner OR matching share_token)
DROP POLICY IF EXISTS "Users can view own prompt shares" ON public.prompt_shares;
DROP POLICY IF EXISTS "RPC can read prompt share by token" ON public.prompt_shares;
DROP POLICY IF EXISTS "Users and share RPC can view prompt shares" ON public.prompt_shares;
CREATE POLICY "Users and share RPC can view prompt shares"
ON public.prompt_shares
FOR SELECT
TO anon, authenticated
USING (
  created_by = (select auth.uid())
  OR share_token = nullif((select current_setting('promplify.share_token', true)), '')
);

-- public.prompt_shares: consolidate UPDATE policies (owner OR matching share_token)
DROP POLICY IF EXISTS "Users can update own prompt shares" ON public.prompt_shares;
DROP POLICY IF EXISTS "RPC can update prompt share views by token" ON public.prompt_shares;
DROP POLICY IF EXISTS "Users and share RPC can update prompt shares" ON public.prompt_shares;
CREATE POLICY "Users and share RPC can update prompt shares"
ON public.prompt_shares
FOR UPDATE
TO anon, authenticated
USING (
  created_by = (select auth.uid())
  OR share_token = nullif((select current_setting('promplify.share_token', true)), '')
)
WITH CHECK (
  created_by = (select auth.uid())
  OR share_token = nullif((select current_setting('promplify.share_token', true)), '')
);

-- public.prompt_template: wrap current_setting(...) in InitPlan subquery
DROP POLICY IF EXISTS "RPC can increment prompt template views" ON public.prompt_template;
CREATE POLICY "RPC can increment prompt template views"
ON public.prompt_template
FOR UPDATE
TO anon, authenticated
USING (
  id = nullif((select current_setting('promplify.template_view_id', true)), '')::bigint
)
WITH CHECK (
  id = nullif((select current_setting('promplify.template_view_id', true)), '')::bigint
);

-- public.prompts: wrap current_setting(...) in InitPlan subquery
DROP POLICY IF EXISTS "Public can view own, plaza, or shared prompts" ON public.prompts;
CREATE POLICY "Public can view own, plaza, or shared prompts"
ON public.prompts
FOR SELECT
TO public
USING (
  user_id = (select auth.uid())
  OR EXISTS (
    SELECT 1
    FROM public.plaza_prompts pp
    WHERE pp.prompt_id = prompts.id
  )
  OR EXISTS (
    SELECT 1
    FROM public.prompt_shares ps
    WHERE ps.prompt_id = prompts.id
      AND ps.share_token = nullif((select current_setting('promplify.share_token', true)), '')
  )
);
