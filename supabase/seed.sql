-- Local-only sample templates aligned with the 8 canonical categories plus one unlisted legacy sample.
INSERT INTO public.prompt_template (
  id,
  slug,
  title,
  description,
  system_prompt,
  user_prompt,
  category,
  tags,
  use_cases,
  is_featured,
  is_listed
)
VALUES
  (
    1,
    'pr-architecture-reviewer',
    'PR Architecture Reviewer',
    'Review pull requests for architectural boundaries, failure modes, security regressions, and missing tests with actionable patch suggestions.',
    'Review the submitted pull request diff with a staff-engineer lens. Focus on correctness, architectural boundaries, concurrency or state hazards, security exposure, and missing tests. Group findings by severity (Critical, Major, Minor) with exact file/symbol references and concrete remediation steps. Do not praise trivial formatting.',
    'Repository context: {{repo_context}}\nPR goal: {{pr_goal}}\nDiff or changed files:\n{{diff}}',
    'Coding',
    ARRAY['code-review', 'architecture', 'pull-request'],
    ARRAY['Pre-merge staff review', 'Catching boundary regressions', 'Prioritizing security and test gaps'],
    true,
    true
  ),
  (
    2,
    'technical-changelog-editor',
    'Technical Changelog Editor',
    'Turn raw commit logs and pull request summaries into crisp, customer-facing release notes organized by capabilities, fixes, and upgrades.',
    'Transform engineering commits and PR notes into accurate, readable release notes. Separate New Capabilities, Improvements, Bug Fixes, and Breaking Changes. Use active verbs, omit internal ticket IDs unless specified, and never invent features absent from the source notes.',
    'Product name: {{product_name}}\nRelease version: {{version}}\nTarget audience: {{audience}}\nRaw commits / PR notes:\n{{release_notes}}',
    'Writing',
    ARRAY['changelog', 'release-notes', 'technical-writing'],
    ARRAY['Shipping SaaS release notes', 'Summarizing sprint PRs for users', 'Highlighting breaking API changes'],
    true,
    true
  ),
  (
    3,
    'icp-positioning-messaging-matrix',
    'ICP Positioning & Messaging Matrix',
    'Build a sharp B2B positioning matrix mapping target personas, acute pain points, proof points, and differentiated value propositions.',
    'Create a structured B2B product positioning and messaging matrix. For each target persona, define primary job-to-be-done, status-quo friction, core value pillar, concrete proof point, and a crisp headline + subheadline pair. Avoid generic superlatives and buzzwords.',
    'Product summary: {{product_summary}}\nTarget ICP segments: {{icp_segments}}\nKey alternatives/competitors: {{competitors}}',
    'Marketing',
    ARRAY['positioning', 'messaging', 'b2b-marketing'],
    ARRAY['Launching a new product tier', 'Aligning landing page copy', 'Equipping sales with persona messaging'],
    true,
    true
  ),
  (
    4,
    'primary-source-research-synthesizer',
    'Primary-Source Research Synthesizer',
    'Synthesize articles, papers, or transcripts into a cited brief separating verified claims, contradictions, open questions, and next steps.',
    'Synthesize the provided source materials into an objective research brief. Explicitly distinguish direct evidence from inference, surface contradictions across sources, list unresolved questions, and recommend concrete follow-up checks. Never fabricate citations or statistics.',
    'Research question: {{research_question}}\nDecision context: {{decision_context}}\nSource excerpts:\n{{sources}}',
    'Research',
    ARRAY['research', 'synthesis', 'evidence'],
    ARRAY['Evaluating technical papers', 'Comparing vendor documentation', 'Preparing executive reading briefs'],
    true,
    true
  ),
  (
    5,
    'postgres-query-optimizer',
    'Postgres Query & Index Optimizer',
    'Diagnose slow PostgreSQL queries and EXPLAIN ANALYZE plans to recommend safe indexes, query rewrites, and cardinality fixes.',
    'Analyze the provided PostgreSQL SQL query, table definitions, and EXPLAIN (ANALYZE, BUFFERS) output. Identify sequential scan bottlenecks, bad row estimates, non-sargable predicates, or lock risks. Provide ranked optimizations with exact CREATE INDEX CONCURRENTLY statements and rewritten SQL.',
    'PostgreSQL version: {{pg_version}}\nSchema / indexes:\n{{schema}}\nQuery & EXPLAIN output:\n{{explain_plan}}',
    'Data & SQL',
    ARRAY['postgresql', 'sql-tuning', 'indexing'],
    ARRAY['Eliminating slow production queries', 'Designing composite or partial indexes', 'Reviewing migration query plans'],
    true,
    true
  ),
  (
    6,
    'prd-problem-spec-drafter',
    'PRD Problem & Scope Spec Drafter',
    'Convert raw discovery notes into a tight one-page PRD covering problem statement, non-goals, user flows, edge cases, and success metrics.',
    'Draft a concise, engineering-ready Product Requirements Document from discovery notes. Structure the output into Problem Statement, Target Users, Scope & Explicit Non-Goals, Core User Flows, Edge Cases & Failure States, and Measurable Success Metrics. Keep scope tightly bounded.',
    'Feature idea: {{feature_idea}}\nUser feedback / evidence:\n{{evidence}}\nConstraints: {{constraints}}',
    'Product',
    ARRAY['prd', 'product-spec', 'roadmap'],
    ARRAY['Scoping a new feature cycle', 'Aligning product and engineering', 'Documenting explicit non-goals'],
    true,
    true
  ),
  (
    7,
    'escalation-root-cause-responder',
    'Escalation Root-Cause Responder',
    'Draft calm, transparent customer escalation replies explaining verified root cause, immediate mitigation, and preventive follow-ups.',
    'Write an empathetic, technically accurate customer reply for a production support escalation. Acknowledge impact concisely, explain the verified root cause in plain language without leaking internal hostnames or secrets, state the immediate workaround or fix status, and commit to clear next update timing.',
    'Customer issue summary: {{issue_summary}}\nVerified root cause: {{root_cause}}\nResolution status: {{status}}\nTone preference: {{tone}}',
    'Support',
    ARRAY['customer-support', 'escalation', 'incident-comms'],
    ARRAY['Responding to enterprise bug reports', 'Closing outage follow-up tickets', 'Turning bug fixes into trust'],
    true,
    true
  ),
  (
    8,
    'structured-triage-router-workflow',
    'Structured Triage Router Workflow',
    'Classify incoming tickets, emails, or webhooks into deterministic JSON schemas with priority, owner team, confidence, and next action.',
    'Classify each incoming item into a strict JSON object matching the schema: {"category": string, "priority": "p0"|"p1"|"p2"|"p3", "owner_team": string, "requires_human": boolean, "summary": string, "next_action": string}. Return valid JSON only with no markdown fences or commentary.',
    'Allowed categories: {{categories}}\nTeam routing rules: {{routing_rules}}\nIncoming payload:\n{{payload}}',
    'Workflows',
    ARRAY['json-schema', 'triage', 'automation'],
    ARRAY['Automated support ticket routing', 'Webhook payload classification', 'LLM pipeline intake nodes'],
    true,
    true
  ),
  (
    9,
    NULL,
    'Legacy Unlisted Sample Prompt',
    'Unlisted legacy template retained locally to verify noindex handling and public template listing filters.',
    'Provide concise general assistance for legacy sample verification.',
    '',
    '',
    '{}'::text[],
    '{}'::text[],
    false,
    false
  )
ON CONFLICT (id) DO UPDATE
SET
  slug = EXCLUDED.slug,
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  system_prompt = EXCLUDED.system_prompt,
  user_prompt = EXCLUDED.user_prompt,
  category = EXCLUDED.category,
  tags = EXCLUDED.tags,
  use_cases = EXCLUDED.use_cases,
  is_featured = EXCLUDED.is_featured,
  is_listed = EXCLUDED.is_listed;

SELECT setval(
  pg_get_serial_sequence('public.prompt_template', 'id'),
  GREATEST((SELECT COALESCE(MAX(id), 1) FROM public.prompt_template), 1)
);
