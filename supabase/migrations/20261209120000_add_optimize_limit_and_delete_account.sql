BEGIN;

-- Track per-user daily AI prompt optimization requests without exposing direct browser access.
CREATE TABLE public.ai_optimize_usage (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  usage_date date NOT NULL DEFAULT ((now() AT TIME ZONE 'UTC')::date),
  request_count integer NOT NULL DEFAULT 0 CHECK (request_count >= 0),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, usage_date)
);

ALTER TABLE public.ai_optimize_usage ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.ai_optimize_usage FROM PUBLIC, anon, authenticated;

CREATE POLICY "Deny direct browser access to ai optimize usage"
ON public.ai_optimize_usage
AS RESTRICTIVE
FOR ALL
TO anon, authenticated
USING (false)
WITH CHECK (false);

-- Enforce a server-side 20 requests/UTC-day quota for AI prompt optimization.
CREATE OR REPLACE FUNCTION public.optimize_prompt_daily_limit()
RETURNS TABLE (
  allowed boolean,
  used_count integer,
  daily_limit integer,
  remaining integer,
  reset_at timestamp with time zone
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_current_user_id uuid := auth.uid();
  v_utc_today date := (now() AT TIME ZONE 'UTC')::date;
  v_next_reset_at timestamp with time zone := ((v_utc_today + 1)::timestamp AT TIME ZONE 'UTC');
  v_daily_limit constant integer := 20;
  v_updated_count integer;
  v_current_count integer;
BEGIN
  IF v_current_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  INSERT INTO public.ai_optimize_usage (
    user_id,
    usage_date,
    request_count,
    updated_at
  )
  VALUES (
    v_current_user_id,
    v_utc_today,
    1,
    now()
  )
  ON CONFLICT (user_id, usage_date) DO UPDATE
    SET request_count = public.ai_optimize_usage.request_count + 1,
        updated_at = now()
    WHERE public.ai_optimize_usage.request_count < v_daily_limit
  RETURNING public.ai_optimize_usage.request_count
  INTO v_updated_count;

  IF v_updated_count IS NOT NULL THEN
    RETURN QUERY SELECT
      true,
      v_updated_count,
      v_daily_limit,
      GREATEST(0, v_daily_limit - v_updated_count),
      v_next_reset_at;
    RETURN;
  END IF;

  SELECT usage.request_count
  INTO v_current_count
  FROM public.ai_optimize_usage AS usage
  WHERE usage.user_id = v_current_user_id
    AND usage.usage_date = v_utc_today;

  RETURN QUERY SELECT
    false,
    COALESCE(v_current_count, v_daily_limit),
    v_daily_limit,
    0,
    v_next_reset_at;
END;
$function$;

REVOKE ALL ON FUNCTION public.optimize_prompt_daily_limit() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.optimize_prompt_daily_limit() TO authenticated;

-- Allow authenticated users to permanently delete their own account and owned data.
CREATE OR REPLACE FUNCTION public.delete_own_account()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_current_user_id uuid := auth.uid();
BEGIN
  IF v_current_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  -- Delete user-owned rows in FK-safe order for environments where legacy
  -- foreign keys on prompts, categories, or tags use NO ACTION.
  DELETE FROM public.prompts
  WHERE user_id = v_current_user_id;

  UPDATE public.categories
  SET parent_id = NULL
  WHERE user_id = v_current_user_id
    AND parent_id IS NOT NULL;

  DELETE FROM public.categories
  WHERE user_id = v_current_user_id;

  DELETE FROM public.tags
  WHERE user_id = v_current_user_id;

  DELETE FROM auth.users
  WHERE id = v_current_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Account not found' USING ERRCODE = 'P0002';
  END IF;

  RETURN true;
END;
$function$;

REVOKE ALL ON FUNCTION public.delete_own_account() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_own_account() TO authenticated;

COMMIT;
