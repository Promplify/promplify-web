BEGIN;

-- Replace the 1-arg signature cleanly so public.record_product_session has a single RPC signature.
DROP FUNCTION IF EXISTS public.record_product_session(uuid);

CREATE OR REPLACE FUNCTION public.record_product_session(
  p_session_id uuid,
  p_metadata jsonb DEFAULT '{}'::jsonb
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  current_user_id uuid := auth.uid();
  is_second_session boolean := false;
  v_utm_source text := NULL;
  v_utm_medium text := NULL;
  v_utm_campaign text := NULL;
  v_clean_metadata jsonb := '{}'::jsonb;
BEGIN
  IF current_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  IF p_session_id IS NULL THEN
    RAISE EXCEPTION 'Session ID is required' USING ERRCODE = '22004';
  END IF;

  IF p_metadata IS NOT NULL AND jsonb_typeof(p_metadata) = 'object' THEN
    IF jsonb_typeof(p_metadata -> 'utm_source') = 'string' THEN
      v_utm_source := NULLIF(left(btrim(regexp_replace(p_metadata ->> 'utm_source', '[[:cntrl:]]', '', 'g')), 128), '');
    END IF;

    IF jsonb_typeof(p_metadata -> 'utm_medium') = 'string' THEN
      v_utm_medium := NULLIF(left(btrim(regexp_replace(p_metadata ->> 'utm_medium', '[[:cntrl:]]', '', 'g')), 128), '');
    END IF;

    IF jsonb_typeof(p_metadata -> 'utm_campaign') = 'string' THEN
      v_utm_campaign := NULLIF(left(btrim(regexp_replace(p_metadata ->> 'utm_campaign', '[[:cntrl:]]', '', 'g')), 128), '');
    END IF;

    v_clean_metadata := jsonb_strip_nulls(
      jsonb_build_object(
        'utm_source', v_utm_source,
        'utm_medium', v_utm_medium,
        'utm_campaign', v_utm_campaign
      )
    );

    IF octet_length(v_clean_metadata::text) > 2048 THEN
      v_clean_metadata := '{}'::jsonb;
    END IF;
  END IF;

  INSERT INTO public.product_events (
    user_id,
    event_name,
    event_key,
    source,
    entity_type,
    entity_id,
    metadata
  )
  VALUES (
    current_user_id,
    'session_started',
    'session:' || p_session_id::text,
    'web',
    'session',
    p_session_id,
    v_clean_metadata
  )
  ON CONFLICT (event_key) DO UPDATE
    SET metadata = public.product_events.metadata || v_clean_metadata
    WHERE public.product_events.user_id = current_user_id
      AND v_clean_metadata <> '{}'::jsonb
      AND NOT (public.product_events.metadata ? 'utm_campaign')
      AND octet_length((public.product_events.metadata || v_clean_metadata)::text) <= 2048;

  IF EXISTS (
    SELECT 1
    FROM public.product_events previous_session
    WHERE previous_session.user_id = current_user_id
      AND previous_session.event_name = 'session_started'
      AND previous_session.entity_id <> p_session_id
  ) THEN
    INSERT INTO public.product_events (
      user_id,
      event_name,
      event_key,
      source,
      entity_type,
      entity_id
    )
    VALUES (
      current_user_id,
      'second_session_started',
      'second_session:' || current_user_id::text,
      'web',
      'session',
      p_session_id
    )
    ON CONFLICT (event_key) DO NOTHING;

    is_second_session := true;
  END IF;

  RETURN is_second_session;
END;
$function$;

REVOKE ALL ON FUNCTION public.record_product_session(uuid, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_product_session(uuid, jsonb) TO authenticated;

COMMIT;
