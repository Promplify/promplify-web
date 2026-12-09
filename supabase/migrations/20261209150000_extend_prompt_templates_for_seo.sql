BEGIN;

-- Extend public.prompt_template with SEO metadata, structured prompt fields, and listing controls.
ALTER TABLE public.prompt_template
  ADD COLUMN IF NOT EXISTS slug text,
  ADD COLUMN IF NOT EXISTS description text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS user_prompt text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS tags text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS use_cases text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_listed boolean NOT NULL DEFAULT true;

CREATE UNIQUE INDEX IF NOT EXISTS prompt_template_slug_uidx
  ON public.prompt_template (slug);

CREATE INDEX IF NOT EXISTS prompt_template_listed_category_idx
  ON public.prompt_template (is_listed, category, created_at DESC);

-- Ensure service_role can manage templates and Discover governance records via PostgREST.
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.prompt_template TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.profiles TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.prompts TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.plaza_prompts TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.prompt_template_id_seq TO service_role;

COMMIT;
