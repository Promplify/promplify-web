-- Execute only against an isolated database. Every fixture rolls back.
BEGIN;
INSERT INTO auth.users(id) VALUES
 ('a0000000-0000-0000-0000-000000000001'),
 ('a0000000-0000-0000-0000-000000000002');
INSERT INTO public.prompts(id,user_id,title,content,version) VALUES
 ('b0000000-0000-0000-0000-000000000001','a0000000-0000-0000-0000-000000000001','Synthetic A','current A','2.0.0'),
 ('b0000000-0000-0000-0000-000000000002','a0000000-0000-0000-0000-000000000002','Synthetic B','private B','1.0.0');
INSERT INTO public.prompt_versions(prompt_id,version,content,created_by) VALUES
 ('b0000000-0000-0000-0000-000000000001','1.0.0','historical A','a0000000-0000-0000-0000-000000000001'),
 ('b0000000-0000-0000-0000-000000000002','0.9.0','private historical B','a0000000-0000-0000-0000-000000000002');
INSERT INTO public.api_tokens(id,user_id,name,token,expires_at) VALUES
 ('c0000000-0000-0000-0000-000000000001','a0000000-0000-0000-0000-000000000001','Synthetic valid','synthetic-valid',NULL),
 ('c0000000-0000-0000-0000-000000000002','a0000000-0000-0000-0000-000000000001','Synthetic expired','synthetic-expired',now()-interval '1 day');

-- Deliberate elevated entry points must not gain owners, schemas or callers.
DO $$ DECLARE function_name text; BEGIN
 FOR function_name IN SELECT unnest(ARRAY[
  'public.delete_own_account()',
  'public.get_prompt_by_api_token(text,uuid,text)',
  'public.optimize_prompt_daily_limit()',
  'public.record_product_session(uuid, jsonb)',
  'public.record_template_saved(uuid,bigint,text)'
 ]) LOOP
  ASSERT (SELECT prosecdef AND pg_get_userbyid(proowner)='postgres'
   AND proconfig @> ARRAY['search_path=""'] FROM pg_proc WHERE oid=function_name::regprocedure);
 END LOOP;
 ASSERT has_function_privilege('anon','public.get_prompt_by_api_token(text,uuid,text)','EXECUTE');
 ASSERT NOT has_function_privilege('anon','public.record_product_session(uuid, jsonb)','EXECUTE');
 ASSERT NOT has_function_privilege('anon','public.record_template_saved(uuid,bigint,text)','EXECUTE');
 ASSERT NOT has_function_privilege('anon','public.optimize_prompt_daily_limit()','EXECUTE');
 ASSERT has_function_privilege('authenticated','public.optimize_prompt_daily_limit()','EXECUTE');
 ASSERT NOT has_function_privilege('anon','public.delete_own_account()','EXECUTE');
 ASSERT has_function_privilege('authenticated','public.delete_own_account()','EXECUTE');
 ASSERT (SELECT array_agg(p.proname::text ORDER BY p.proname)=ARRAY['delete_own_account','get_prompt_by_api_token','optimize_prompt_daily_limit','record_product_session','record_template_saved']
  FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
  WHERE n.nspname='public' AND p.prosecdef
   AND (has_function_privilege('anon',p.oid,'EXECUTE') OR has_function_privilege('authenticated',p.oid,'EXECUTE')));
 ASSERT (SELECT count(*)=1 FROM pg_policies WHERE schemaname='public' AND tablename='product_events'
  AND permissive='RESTRICTIVE' AND cmd='ALL' AND qual='false' AND with_check='false');
 ASSERT NOT has_table_privilege('anon','public.product_events','SELECT,INSERT,UPDATE,DELETE,TRUNCATE');
 ASSERT NOT has_table_privilege('authenticated','public.product_events','SELECT,INSERT,UPDATE,DELETE,TRUNCATE');
 ASSERT (SELECT count(*)=1 FROM pg_policies WHERE schemaname='public' AND tablename='ai_optimize_usage'
  AND permissive='RESTRICTIVE' AND cmd='ALL' AND qual='false' AND with_check='false');
 ASSERT NOT has_table_privilege('anon','public.ai_optimize_usage','SELECT,INSERT,UPDATE,DELETE,TRUNCATE');
 ASSERT NOT has_table_privilege('authenticated','public.ai_optimize_usage','SELECT,INSERT,UPDATE,DELETE,TRUNCATE');
END $$;

SET LOCAL ROLE anon;
DO $$ BEGIN
 ASSERT (SELECT status_code=401 AND content IS NULL FROM public.get_prompt_by_api_token('invalid','b0000000-0000-0000-0000-000000000001',NULL));
 ASSERT (SELECT status_code=401 AND content IS NULL FROM public.get_prompt_by_api_token('synthetic-expired','b0000000-0000-0000-0000-000000000001',NULL));
 ASSERT (SELECT status_code=404 AND content IS NULL FROM public.get_prompt_by_api_token('synthetic-valid','b0000000-0000-0000-0000-000000000002',NULL));
 ASSERT (SELECT status_code=404 AND content IS NULL FROM public.get_prompt_by_api_token('synthetic-valid','b0000000-0000-0000-0000-000000000002','0.9.0'));
 ASSERT (SELECT status_code=404 FROM public.get_prompt_by_api_token('synthetic-valid','b0000000-0000-0000-0000-000000000001','missing'));
 BEGIN
  PERFORM public.record_product_session('d0000000-0000-0000-0000-000000000001');
  RAISE EXCEPTION 'Anonymous event RPC unexpectedly allowed';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN
  PERFORM * FROM public.optimize_prompt_daily_limit();
  RAISE EXCEPTION 'Anonymous optimize quota RPC unexpectedly allowed';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN
  PERFORM public.delete_own_account();
  RAISE EXCEPTION 'Anonymous account deletion RPC unexpectedly allowed';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
DO $$ BEGIN
 ASSERT NOT EXISTS (SELECT 1 FROM public.product_events WHERE event_name IN ('api_used','api_first_used'));
 ASSERT NOT EXISTS (SELECT 1 FROM public.api_tokens WHERE last_used_at IS NOT NULL);
END $$;

SET LOCAL ROLE anon;
DO $$ BEGIN
 ASSERT (SELECT status_code=200 AND content='current A' FROM public.get_prompt_by_api_token('synthetic-valid','b0000000-0000-0000-0000-000000000001',NULL));
 ASSERT (SELECT status_code=200 AND content='historical A' FROM public.get_prompt_by_api_token('synthetic-valid','b0000000-0000-0000-0000-000000000001','1.0.0'));
END $$;
RESET ROLE;
DO $$ BEGIN
 ASSERT (SELECT count(*)=2 FROM public.product_events WHERE event_name='api_used');
 ASSERT (SELECT count(*)=1 FROM public.product_events WHERE event_name='api_first_used');
 ASSERT (SELECT last_used_at IS NOT NULL FROM public.api_tokens WHERE token='synthetic-valid');
END $$;
DELETE FROM public.api_tokens WHERE token='synthetic-valid';
SET LOCAL ROLE anon;
DO $$ BEGIN ASSERT (SELECT status_code=401 FROM public.get_prompt_by_api_token('synthetic-valid','b0000000-0000-0000-0000-000000000001',NULL)); END $$;
RESET ROLE;

SET LOCAL ROLE authenticated;
DO $$ BEGIN
 BEGIN
  PERFORM public.record_product_session('d0000000-0000-0000-0000-000000000001');
  RAISE EXCEPTION 'Missing identity unexpectedly allowed';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN
  PERFORM * FROM public.optimize_prompt_daily_limit();
  RAISE EXCEPTION 'Missing identity unexpectedly allowed for optimize quota';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN
  PERFORM public.delete_own_account();
  RAISE EXCEPTION 'Missing identity unexpectedly allowed for account deletion';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SELECT set_config('request.jwt.claim.sub','a0000000-0000-0000-0000-000000000001',true);
DO $$ DECLARE attempt integer; quota record; BEGIN
 ASSERT NOT public.record_product_session('d0000000-0000-0000-0000-000000000001');
 ASSERT NOT public.record_product_session('d0000000-0000-0000-0000-000000000001',
  jsonb_build_object(
   'utm_source',' email ',
   'utm_medium','broadcast',
   'utm_campaign','v2_relaunch',
   'email','pii@example.invalid',
   'oversized',repeat('x',3000)
  )
 );
 ASSERT NOT public.record_product_session('d0000000-0000-0000-0000-000000000001',
  jsonb_build_object('utm_campaign','should_not_overwrite')
 );
 ASSERT public.record_product_session('d0000000-0000-0000-0000-000000000002',
  jsonb_build_object(
   'utm_source','newsletter',
   'utm_campaign',repeat('c',200),
   'utm_medium',12345,
   'ignored','secret'
  )
 );
 ASSERT public.record_template_saved('b0000000-0000-0000-0000-000000000001',900001,'templates');
 ASSERT NOT public.record_template_saved('b0000000-0000-0000-0000-000000000001',900001,'templates');
 BEGIN
  PERFORM public.record_template_saved('b0000000-0000-0000-0000-000000000002',900001,'templates');
  RAISE EXCEPTION 'Cross-user template event unexpectedly allowed';
 EXCEPTION WHEN SQLSTATE 'PT404' THEN NULL; END;
 BEGIN
  PERFORM public.record_template_saved('b0000000-0000-0000-0000-000000000001',900001,'untrusted');
  RAISE EXCEPTION 'Invalid event source unexpectedly allowed';
 EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 BEGIN
  PERFORM public.record_template_saved('b0000000-0000-0000-0000-000000000001',900001,NULL);
  RAISE EXCEPTION 'Null event source unexpectedly allowed';
 EXCEPTION WHEN invalid_parameter_value THEN NULL; END;

 FOR attempt IN 1..20 LOOP
  SELECT * INTO quota FROM public.optimize_prompt_daily_limit();
  ASSERT quota.allowed AND quota.used_count=attempt AND quota.daily_limit=20
   AND quota.remaining=20-attempt AND quota.reset_at > now();
 END LOOP;
 SELECT * INTO quota FROM public.optimize_prompt_daily_limit();
 ASSERT NOT quota.allowed AND quota.used_count=20 AND quota.daily_limit=20
  AND quota.remaining=0 AND quota.reset_at > now();
END $$;
RESET ROLE;
DO $$ BEGIN
 ASSERT (SELECT count(*)=2 FROM public.product_events WHERE event_name='session_started');
 ASSERT (SELECT count(*)=1 FROM public.product_events WHERE event_name='second_session_started');
 ASSERT (SELECT metadata=jsonb_build_object('utm_source','email','utm_medium','broadcast','utm_campaign','v2_relaunch')
  FROM public.product_events WHERE event_key='session:d0000000-0000-0000-0000-000000000001');
 ASSERT (SELECT metadata=jsonb_build_object('utm_source','newsletter','utm_campaign',repeat('c',128))
  FROM public.product_events WHERE event_key='session:d0000000-0000-0000-0000-000000000002');
 ASSERT (SELECT count(*)=1 FROM public.product_events WHERE event_name='template_saved');
 ASSERT NOT EXISTS (SELECT 1 FROM public.product_events WHERE user_id='a0000000-0000-0000-0000-000000000002' AND event_name IN ('session_started','template_saved'));
 ASSERT (SELECT request_count=20 FROM public.ai_optimize_usage WHERE user_id='a0000000-0000-0000-0000-000000000001' AND usage_date=(now() AT TIME ZONE 'UTC')::date);
END $$;

-- Dedicated synthetic user D exercises self-service deletion across nested categories, prompts, tags, shares, plaza, and tokens without affecting A/B.
INSERT INTO auth.users(id) VALUES ('a0000000-0000-0000-0000-000000000004');
INSERT INTO public.categories(id,user_id,name,parent_id) VALUES
 ('e0000000-0000-0000-0000-000000000001','a0000000-0000-0000-0000-000000000004','Parent D',NULL),
 ('e0000000-0000-0000-0000-000000000002','a0000000-0000-0000-0000-000000000004','Child D','e0000000-0000-0000-0000-000000000001');
INSERT INTO public.prompts(id,user_id,title,content,version,category_id) VALUES
 ('b0000000-0000-0000-0000-000000000004','a0000000-0000-0000-0000-000000000004','Synthetic D','content D','1.0.0','e0000000-0000-0000-0000-000000000002');
INSERT INTO public.prompt_versions(prompt_id,version,content,created_by) VALUES
 ('b0000000-0000-0000-0000-000000000004','1.0.0','v1 D','a0000000-0000-0000-0000-000000000004');
INSERT INTO public.tags(id,user_id,name) VALUES
 ('f0000000-0000-0000-0000-000000000004','a0000000-0000-0000-0000-000000000004','synthetic-d-tag');
INSERT INTO public.prompt_tags(prompt_id,tag_id) VALUES
 ('b0000000-0000-0000-0000-000000000004','f0000000-0000-0000-0000-000000000004');
INSERT INTO public.prompt_shares(prompt_id,share_token,created_by) VALUES
 ('b0000000-0000-0000-0000-000000000004','synthetic-d-share','a0000000-0000-0000-0000-000000000004');
INSERT INTO public.plaza_prompts(id,prompt_id,user_id) VALUES
 ('d1000000-0000-0000-0000-000000000004','b0000000-0000-0000-0000-000000000004','a0000000-0000-0000-0000-000000000004');
INSERT INTO public.plaza_likes(plaza_prompt_id,user_id) VALUES
 ('d1000000-0000-0000-0000-000000000004','a0000000-0000-0000-0000-000000000001');
INSERT INTO public.api_tokens(id,user_id,name,token) VALUES
 ('c0000000-0000-0000-0000-000000000004','a0000000-0000-0000-0000-000000000004','Synthetic D token','synthetic-d-token');

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','a0000000-0000-0000-0000-000000000004',true);
DO $$ BEGIN
 PERFORM * FROM public.optimize_prompt_daily_limit();
 ASSERT NOT public.record_product_session('d0000000-0000-0000-0000-000000000004');
 ASSERT NOT public.record_product_session('d0000000-0000-0000-0000-000000000004','["bad"]'::jsonb);
 ASSERT public.record_product_session('d0000000-0000-0000-0000-000000000005',
  jsonb_build_object(
   'utm_source',repeat(E'\x01',128),
   'utm_medium',E'em\x07ail\n',
   'utm_campaign',E'\x7f' || repeat(E'\x02',150) || repeat('z',150)
  )
 );
END $$;
RESET ROLE;
DO $$ BEGIN
 ASSERT (SELECT metadata=jsonb_build_object('utm_medium','email','utm_campaign',repeat('z',128))
  AND octet_length(metadata::text)<=2048
  FROM public.product_events WHERE event_key='session:d0000000-0000-0000-0000-000000000005');
END $$;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','a0000000-0000-0000-0000-000000000004',true);
DO $$ BEGIN
 ASSERT public.delete_own_account();
 BEGIN
  PERFORM public.delete_own_account();
  RAISE EXCEPTION 'Repeated delete_own_account unexpectedly succeeded';
 EXCEPTION WHEN no_data_found THEN NULL; END;
END $$;
RESET ROLE;
DO $$ BEGIN
 ASSERT NOT EXISTS (SELECT 1 FROM auth.users WHERE id='a0000000-0000-0000-0000-000000000004');
 ASSERT NOT EXISTS (SELECT 1 FROM public.profiles WHERE id='a0000000-0000-0000-0000-000000000004');
 ASSERT NOT EXISTS (SELECT 1 FROM public.prompts WHERE user_id='a0000000-0000-0000-0000-000000000004');
 ASSERT NOT EXISTS (SELECT 1 FROM public.prompt_versions WHERE prompt_id='b0000000-0000-0000-0000-000000000004');
 ASSERT NOT EXISTS (SELECT 1 FROM public.categories WHERE user_id='a0000000-0000-0000-0000-000000000004');
 ASSERT NOT EXISTS (SELECT 1 FROM public.tags WHERE user_id='a0000000-0000-0000-0000-000000000004');
 ASSERT NOT EXISTS (SELECT 1 FROM public.prompt_tags WHERE prompt_id='b0000000-0000-0000-0000-000000000004');
 ASSERT NOT EXISTS (SELECT 1 FROM public.prompt_shares WHERE created_by='a0000000-0000-0000-0000-000000000004');
 ASSERT NOT EXISTS (SELECT 1 FROM public.plaza_prompts WHERE user_id='a0000000-0000-0000-0000-000000000004');
 ASSERT NOT EXISTS (SELECT 1 FROM public.plaza_likes WHERE plaza_prompt_id='d1000000-0000-0000-0000-000000000004');
 ASSERT NOT EXISTS (SELECT 1 FROM public.api_tokens WHERE user_id='a0000000-0000-0000-0000-000000000004');
 ASSERT NOT EXISTS (SELECT 1 FROM public.ai_optimize_usage WHERE user_id='a0000000-0000-0000-0000-000000000004');
 ASSERT NOT EXISTS (SELECT 1 FROM public.product_events WHERE user_id='a0000000-0000-0000-0000-000000000004');
 -- Users A and B remain untouched.
 ASSERT EXISTS (SELECT 1 FROM auth.users WHERE id='a0000000-0000-0000-0000-000000000001');
 ASSERT EXISTS (SELECT 1 FROM auth.users WHERE id='a0000000-0000-0000-0000-000000000002');
 ASSERT (SELECT count(*)=2 FROM public.prompts WHERE id IN ('b0000000-0000-0000-0000-000000000001','b0000000-0000-0000-0000-000000000002'));
END $$;

-- Defense in depth: even accidental future grants and permissive policies fail.
GRANT SELECT,INSERT,UPDATE,DELETE ON public.product_events TO anon,authenticated;
CREATE POLICY "Synthetic accidental grant" ON public.product_events FOR ALL TO anon,authenticated USING (true) WITH CHECK (true);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.ai_optimize_usage TO anon,authenticated;
CREATE POLICY "Synthetic accidental optimize grant" ON public.ai_optimize_usage FOR ALL TO anon,authenticated USING (true) WITH CHECK (true);
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','a0000000-0000-0000-0000-000000000001',true);
DO $$ DECLARE changed integer; BEGIN
 ASSERT NOT EXISTS (SELECT 1 FROM public.product_events);
 UPDATE public.product_events SET source='api';
 GET DIAGNOSTICS changed=ROW_COUNT; ASSERT changed=0;
 DELETE FROM public.product_events;
 GET DIAGNOSTICS changed=ROW_COUNT; ASSERT changed=0;
 BEGIN
  INSERT INTO public.product_events(user_id,event_name,event_key,source)
  VALUES ('a0000000-0000-0000-0000-000000000001','session_started','synthetic-direct','web');
  RAISE EXCEPTION 'Direct event insert unexpectedly allowed';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;

 ASSERT NOT EXISTS (SELECT 1 FROM public.ai_optimize_usage);
 UPDATE public.ai_optimize_usage SET request_count=0;
 GET DIAGNOSTICS changed=ROW_COUNT; ASSERT changed=0;
 DELETE FROM public.ai_optimize_usage;
 GET DIAGNOSTICS changed=ROW_COUNT; ASSERT changed=0;
 BEGIN
  INSERT INTO public.ai_optimize_usage(user_id,usage_date,request_count)
  VALUES ('a0000000-0000-0000-0000-000000000001',(now() AT TIME ZONE 'UTC')::date,99);
  RAISE EXCEPTION 'Direct ai_optimize_usage insert unexpectedly allowed';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
ROLLBACK;
