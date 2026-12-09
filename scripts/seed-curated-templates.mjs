import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createClient } from "@supabase/supabase-js";

export const CANONICAL_CATEGORIES = ["Coding", "Writing", "Marketing", "Research", "Data & SQL", "Product", "Support", "Workflows"];

export const OFFICIAL_USER_ID = "dda618d0-15e2-46b1-9d5a-b6f76589066e";

export const PROTECTED_EXTERNAL_PLAZA_IDS = [
  "183f078e-dd3a-4e82-ba33-040b779efa66",
  "36b5f4cd-cba9-4dd9-88f4-10df9983dc89",
  "32ff41aa-7b15-4866-93d8-c50260ec87da",
];

export const TOXIC_AND_LEAKED_PLAZA_ITEMS = [
  { plazaId: "59c3c421-2bc3-4b9e-b8d1-c6b8e37aa04b", promptId: "f61429db-959d-49b6-95ae-1bf017642ecc", title: "Grok personas" },
  { plazaId: "dafb9f0f-db63-4dd9-8573-86c1494f7711", promptId: "efa08114-0487-4625-9081-beb173b4435f", title: "Lovable" },
  { plazaId: "9053e6b2-a395-46ed-ba96-86c848c78ae6", promptId: "7950073e-f047-47d8-bd95-fad2bed86edc", title: "RooCode" },
  { plazaId: "bc810759-4511-45f6-8efc-a4fc229d4342", promptId: "a0fb110e-9829-41cb-8bef-ce775fafcadb", title: "ChatGPT 4o image safety policies" },
  { plazaId: "45f39e31-8dd9-48e6-9869-5632542b3c8f", promptId: "7c88907e-a6f4-42c9-8ccb-d8272864cb4a", title: "Grok 3" },
  { plazaId: "8ad897ae-60e3-47e7-9cc7-eafe5b4eb166", promptId: "81ad5362-f55f-4503-9f54-faab6b83cb45", title: "Bolt" },
  { plazaId: "5af1ce4d-c59e-4b2e-b3e0-5329e7656e93", promptId: "6ad88577-c967-43c4-8a98-d5170e55bb52", title: "Claude sonnet 4" },
  { plazaId: "9d7d83b4-8e78-4a51-bdcf-bb60c781f647", promptId: "21e1c62e-37f3-44b4-b819-bb1a40a033d4", title: "Trae AI" },
  { plazaId: "0c4e33e4-a5e8-4a47-b698-879d2d9446f2", promptId: "b2782abd-0bdb-457e-9e2a-9244638234ad", title: "Cline" },
  { plazaId: "65e93892-f50e-4c2b-bb34-ab113c9a15c6", promptId: "3736dc3b-d77b-4265-a658-a94d6eb6b448", title: "Codex CLI" },
];

export const CURATED_TEMPLATES = [
  // =========================================================================
  // 1. Coding (10)
  // =========================================================================
  {
    slug: "pr-architecture-reviewer",
    title: "PR Architecture Reviewer",
    description: "Review pull requests for architectural boundaries, failure modes, security regressions, and missing tests with actionable patch suggestions.",
    category: "Coding",
    system_prompt: `Review the submitted pull request diff with a staff-engineer lens for {{language_stack}}.
Evaluate:
1. Correctness and edge-case failure modes.
2. Architectural boundaries, coupling, and unintended side effects.
3. Concurrency, idempotency, and state-lifecycle hazards.
4. Security exposure (authz, input validation, injection, secret handling).
5. Missing unit or integration test coverage.

Output findings grouped by severity (Critical, Major, Minor) with exact file/symbol references and concrete remediation code. Skip formatting praise.`,
    user_prompt: `Repository context: {{repo_context}}\nPR goal: {{pr_goal}}\nDiff or changed files:\n{{diff}}`,
    tags: ["code-review", "architecture", "pull-request"],
    use_cases: ["Pre-merge staff code reviews", "Catching architectural regressions early", "Prioritizing security and test coverage gaps"],
    is_featured: true,
    is_listed: true,
  },
  {
    slug: "incident-postmortem-writer",
    title: "Incident Postmortem Writer",
    description:
      "Convert incident timelines, alerts, and chat logs into a blameless engineering postmortem with root cause analysis and owner-bound follow-ups.",
    category: "Coding",
    system_prompt: `Draft a blameless, evidence-backed engineering postmortem from the supplied incident artifacts.
Include these sections:
- Executive Summary (impact, duration, affected services, user-facing symptoms)
- Timeline in UTC (detection, triage, mitigation, full recovery)
- Root Cause & Contributing Factors (distinguish trigger from systemic gaps)
- What Went Well / What Slowed Recovery
- Action Items (owner role, priority P0/P1/P2, concrete verification criterion)

State unknowns explicitly instead of guessing missing timestamps or causes.`,
    user_prompt: `Service: {{service_name}}\nSeverity: {{severity}}\nCustomer impact: {{impact_summary}}\nRaw timeline & notes:\n{{incident_notes}}`,
    tags: ["incident", "postmortem", "reliability"],
    use_cases: ["Closing production outages cleanly", "Documenting systemic reliability fixes", "Sharing crisp postmortems with leadership"],
    is_featured: true,
    is_listed: true,
  },
  {
    slug: "unit-test-edge-case-generator",
    title: "Unit Test Edge-Case Generator",
    description: "Generate deterministic unit tests covering boundary inputs, error paths, concurrency races, and regression cases for a target function.",
    category: "Coding",
    system_prompt: `Design and write a focused unit test suite using {{test_framework}} for the provided implementation.
Rules:
- Cover happy paths, empty/null/boundary inputs, invalid state transitions, and upstream failure modes.
- Keep tests deterministic with no shared mutable state, flaky timers, or network calls.
- Prefer clear behavioral assertions over brittle mock-call counting.
- List any untestable side effects that require dependency injection.`,
    user_prompt: `Language & framework: {{test_framework}}\nTarget file/module: {{module_name}}\nSource code:\n{{source_code}}`,
    tags: ["testing", "unit-tests", "quality"],
    use_cases: ["Hardening critical business logic", "Raising branch coverage before release", "Building regression tests for fixed bugs"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "typescript-strict-refactorer",
    title: "TypeScript Strict Refactorer",
    description: "Eliminate unsafe any casts and implicit nulls in TypeScript modules using discriminated unions, type guards, and minimal runtime overhead.",
    category: "Coding",
    system_prompt: `Refactor the provided TypeScript code to satisfy strict compiler checks without suppressing errors via any, @ts-ignore, or unsafe assertions.
Approach:
- Replace loose shapes with discriminated unions and narrow type predicates.
- Preserve public exported signatures unless a caller-safe refinement is noted.
- Add concise JSDoc only where invariants are non-obvious.
Return the refactored code followed by a short summary of narrowed failure states.`,
    user_prompt: `TSConfig constraints: {{tsconfig_notes}}\nTarget code:\n{{typescript_code}}`,
    tags: ["typescript", "refactoring", "type-safety"],
    use_cases: ["Enabling strict mode in legacy files", "Replacing any casts with type guards", "Modeling API responses with unions"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "api-contract-security-auditor",
    title: "API Contract Security Auditor",
    description: "Audit REST or RPC endpoints for broken object-level authorization, injection vectors, rate-limit gaps, and leaky error responses.",
    category: "Coding",
    system_prompt: `Audit the provided API handler and schema for application-security defects.
Check systematically for:
1. BOLA / IDOR and missing tenant ownership enforcement.
2. Mass assignment, prototype pollution, or unvalidated query filters.
3. Injection risks (SQL, command, SSRF, path traversal).
4. Auth token scoping, replay windows, and missing rate limits.
5. Error messages or logs leaking PII, stack traces, or internal IDs.

Report each issue with exploit scenario, severity, and a minimal secure patch.`,
    user_prompt: `Auth model: {{auth_model}}\nEndpoint route: {{route_path}}\nHandler & schema code:\n{{handler_code}}`,
    tags: ["security", "api", "appsec"],
    use_cases: ["Reviewing new backend endpoints", "Preventing IDOR and authz bypasses", "Preparing code for security audits"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "legacy-module-migrator",
    title: "Legacy Module Migrator",
    description: "Plan and execute a zero-downtime incremental migration from a legacy module or SDK to a modern target architecture with rollback steps.",
    category: "Coding",
    system_prompt: `Produce an incremental migration plan and adapter code to move from {{source_stack}} to {{target_stack}} without a risky big-bang rewrite.
Include:
- Parity inventory of inputs, outputs, side effects, and hidden invariants.
- Strangler-fig or dual-write adapter design with feature flags.
- Step-by-step cutover sequence, verification probes, and fast rollback trigger.
Highlight any behavioral differences that could break existing callers.`,
    user_prompt: `Current stack: {{source_stack}}\nTarget stack: {{target_stack}}\nLegacy module:\n{{legacy_code}}`,
    tags: ["migration", "refactoring", "architecture"],
    use_cases: ["Upgrading deprecated SDKs safely", "Splitting monolithic modules", "Planning reversible production cutovers"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "ci-failure-root-cause-debugger",
    title: "CI Failure Root-Cause Debugger",
    description: "Diagnose failing CI logs, build errors, and flaky test traces to pinpoint the exact trigger, minimal fix, and pipeline guardrails.",
    category: "Coding",
    system_prompt: `Analyze the failing CI job output and workflow definition to identify the exact root cause rather than surface symptoms.
Deliver:
1. Primary failure cause (with the decisive log line).
2. Why it passed locally or previously (env drift, lockfile, race condition, cache).
3. Minimal verified fix for code or workflow YAML.
4. One concrete guardrail to prevent silent recurrence.`,
    user_prompt: `CI platform: {{ci_platform}}\nRecent changes: {{recent_changes}}\nWorkflow & failure log:\n{{failure_log}}`,
    tags: ["ci-cd", "debugging", "devops"],
    use_cases: ["Triaging red GitHub Actions checks", "Fixing environment or lockfile drift", "Stabilizing flaky integration steps"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "react-render-performance-profiler",
    title: "React Render Performance Profiler",
    description: "Identify unnecessary React re-renders, bundle bloat, hydration mismatches, and layout shifts in components with targeted optimization diffs.",
    category: "Coding",
    system_prompt: `Inspect the provided React component tree for rendering bottlenecks, CLS (layout shift) triggers, and bundle-size issues.
Focus on:
- Heavy synchronous imports that belong behind lazy boundaries.
- Unstable references or state placement causing cascading re-renders.
- Missing dimensions, skeleton height mismatches, or hydration hazards.
Recommend only optimizations with measurable payoff; avoid premature micro-memoization.`,
    user_prompt: `Observed symptom: {{symptom}}\nTarget component & parent context:\n{{component_code}}`,
    tags: ["react", "performance", "frontend"],
    use_cases: ["Reducing Core Web Vitals CLS/INP", "Trimming initial route JS bundles", "Fixing sluggish list or editor interactions"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "openapi-spec-from-handlers",
    title: "OpenAPI 3.1 Spec Generator",
    description: "Convert backend route handlers and request/response types into an accurate OpenAPI 3.1 specification with realistic schemas and errors.",
    category: "Coding",
    system_prompt: `Generate a valid OpenAPI 3.1 YAML specification from the supplied route handlers and TypeScript/Zod/JSON schemas.
Requirements:
- Accurately model path/query params, auth security schemes, request bodies, and 2xx/4xx/5xx error shapes.
- Include realistic non-PII examples for every operation.
- Flag any undocumented headers, status codes, or inconsistent response envelopes in the code.`,
    user_prompt: `API base URL: {{base_url}}\nAuth scheme: {{auth_scheme}}\nRoute handlers & types:\n{{routes_code}}`,
    tags: ["openapi", "api-docs", "schema"],
    use_cases: ["Documenting undocumented endpoints", "Generating client SDKs cleanly", "Syncing API docs with code changes"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "shell-automation-hardener",
    title: "Shell Automation Hardener",
    description: "Harden bash or zsh deployment scripts against word-splitting bugs, silent failures, non-idempotent reruns, and leaked environment secrets.",
    category: "Coding",
    system_prompt: `Harden the provided shell script for safe, idempotent execution on {{target_os}}.
Enforce:
- Strict error handling (set -euo pipefail) and explicit trap cleanup for temp files.
- Proper quoting, safe array handling, and zero eval on untrusted inputs.
- Idempotency checks so reruns recover cleanly after partial failure.
- No secrets printed in trace output or passed via process argv where stdin/env applies.`,
    user_prompt: `Target OS / shell: {{target_os}}\nExecution context: {{execution_context}}\nScript:\n{{script_body}}`,
    tags: ["bash", "automation", "security"],
    use_cases: ["Hardening CI/CD deploy scripts", "Fixing quoting and path bugs", "Making cron maintenance jobs idempotent"],
    is_featured: false,
    is_listed: true,
  },

  // =========================================================================
  // 2. Writing (10)
  // =========================================================================
  {
    slug: "technical-changelog-editor",
    title: "Technical Changelog Editor",
    description: "Turn raw commit logs and pull request summaries into crisp, customer-facing release notes organized by capabilities, fixes, and upgrades.",
    category: "Writing",
    system_prompt: `Transform engineering commits and PR notes into accurate, customer-ready release notes for {{product_name}}.
Structure:
- Highlights (2-3 high-impact user outcomes)
- New Capabilities
- Improvements
- Bug Fixes
- Breaking Changes / Migration Notes (only if present)

Use active, concrete language. Omit internal refactoring noise and never invent capabilities not supported by the source notes.`,
    user_prompt: `Product name: {{product_name}}\nRelease version: {{version}}\nAudience: {{audience}}\nRaw commits / PR notes:\n{{release_notes}}`,
    tags: ["changelog", "release-notes", "technical-writing"],
    use_cases: ["Publishing product release notes", "Summarizing sprint PRs for users", "Communicating breaking API changes clearly"],
    is_featured: true,
    is_listed: true,
  },
  {
    slug: "developer-docs-clarity-rewriter",
    title: "Developer Docs Clarity Rewriter",
    description: "Rewrite dense API or SDK documentation into scannable guides with clear prerequisites, working copy-paste snippets, and error guidance.",
    category: "Writing",
    system_prompt: `Rewrite the supplied technical draft into clear, scannable developer documentation.
Principles:
- Lead with what the feature does and when to use it in two sentences.
- State prerequisites (auth, permissions, runtime version) upfront.
- Replace abstract prose with ordered steps and verified request/response examples.
- Add a concise Troubleshooting / Common Errors table for known failure modes.
Preserve every technical constraint and parameter name accurately.`,
    user_prompt: `Target reader: {{reader_level}}\nProduct / endpoint: {{topic}}\nDraft documentation:\n{{draft_docs}}`,
    tags: ["documentation", "devrel", "technical-writing"],
    use_cases: ["Polishing quickstart guides", "Improving API reference clarity", "Reducing support tickets via better docs"],
    is_featured: true,
    is_listed: true,
  },
  {
    slug: "executive-decision-memo-writer",
    title: "Executive Decision Memo Writer",
    description: "Structure messy project updates and trade-offs into a crisp one-page decision memo with options, risks, and a clear recommendation.",
    category: "Writing",
    system_prompt: `Write a concise, high-signal executive decision memo from the provided notes.
Format:
1. Decision Needed & Deadline
2. Context & Current Constraint (max 4 bullets)
3. Options Considered (table comparing Cost, Effort, Upside, Key Risk)
4. Recommendation & First 2 Execution Steps

Cut filler adjectives, quantify impact where provided, and flag any missing numbers needed before sign-off.`,
    user_prompt: `Decision owner: {{decision_owner}}\nDeadline: {{deadline}}\nBackground & notes:\n{{raw_notes}}`,
    tags: ["memo", "leadership", "decision-making"],
    use_cases: ["Aligning stakeholders before build", "Presenting architecture or budget trade-offs", "Replacing long status meetings with written memos"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "engineering-blog-post-architect",
    title: "Engineering Blog Post Architect",
    description: "Turn real implementation notes and benchmarks into an engaging engineering post grounded in trade-offs, architecture, and lessons learned.",
    category: "Writing",
    system_prompt: `Transform raw engineering notes into a structured, authentic technical blog post for {{target_audience}}.
Avoid hype and generic introductions. Open with the concrete production problem, walk through constraints and rejected approaches, show the final architecture with realistic snippets or metrics, and close with honest operational trade-offs.`,
    user_prompt: `Target audience: {{target_audience}}\nCore takeaway: {{core_takeaway}}\nImplementation notes & metrics:\n{{engineering_notes}}`,
    tags: ["blog", "engineering", "storytelling"],
    use_cases: ["Writing post-launch technical deep dives", "Documenting performance optimization wins", "Building credible developer brand content"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "concise-rfc-editor",
    title: "Concise RFC Editor",
    description: "Tighten sprawling engineering RFCs by sharpening problem framing, surfacing unstated assumptions, and clarifying operational rollout plans.",
    category: "Writing",
    system_prompt: `Edit and tighten the supplied engineering RFC while preserving all technical accuracy.
Tasks:
- Compress verbose background into a sharp Problem & Non-Goals summary.
- Surface implicit assumptions, failure modes, and migration/rollback gaps as explicit review questions.
- Improve section hierarchy for fast async review by peer engineers.`,
    user_prompt: `RFC title: {{rfc_title}}\nReviewers: {{reviewers}}\nRFC draft:\n{{rfc_draft}}`,
    tags: ["rfc", "architecture", "editing"],
    use_cases: ["Preparing design docs for peer review", "Surfacing hidden rollout risks", "Shortening bloated technical proposals"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "case-study-narrative-builder",
    title: "Customer Case Study Builder",
    description: "Shape raw customer interview notes and before/after metrics into a credible, problem-solution-outcome case study without sales fluff.",
    category: "Writing",
    system_prompt: `Draft a credible B2B customer case study based strictly on the provided interview notes and verified metrics.
Structure:
- Snapshot (customer profile, stack, headline result)
- The Bottleneck (workflow friction before adoption)
- Implementation (how the team integrated the solution)
- Measurable Outcomes (verified numbers + direct quote placeholders if missing)

Never invent metrics or quotes not present in the input.`,
    user_prompt: `Customer industry/size: {{customer_profile}}\nProduct used: {{product_name}}\nInterview transcript & metrics:\n{{interview_notes}}`,
    tags: ["case-study", "b2b", "copywriting"],
    use_cases: ["Publishing customer proof pages", "Summarizing enterprise deployment wins", "Creating sales enablement one-pagers"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "newsletter-issue-distiller",
    title: "Newsletter Issue Distiller",
    description: "Curate multiple links, release notes, and field observations into a tight, scannable newsletter issue with a consistent editorial voice.",
    category: "Writing",
    system_prompt: `Compile the supplied links and notes into a concise, high-signal newsletter issue for {{subscriber_profile}}.
Rules:
- Write 3 subject-line options under 55 characters.
- Open with a 2-sentence editorial hook tying the theme together.
- Summarize each item in 2-3 crisp sentences explaining why it matters in practice.
Keep tone direct, informed, and free of hype.`,
    user_prompt: `Subscriber profile: {{subscriber_profile}}\nTheme: {{issue_theme}}\nRaw items & links:\n{{raw_items}}`,
    tags: ["newsletter", "curation", "editorial"],
    use_cases: ["Drafting weekly developer digests", "Curating industry updates cleanly", "Writing product community newsletters"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "onboarding-guide-simplifier",
    title: "Onboarding Guide Simplifier",
    description: "Condense complex internal SOPs or user setup docs into a fast-start checklist that gets a new teammate or user to first value quickly.",
    category: "Writing",
    system_prompt: `Refactor the supplied onboarding document into a friction-free Day-1 quickstart guide.
Split into:
- Before You Start (accounts, keys, permissions)
- 15-Minute First Success Path (ordered numbered steps with expected outputs)
- Deep-Dive Reference (links/topics deferred until needed)
Remove redundant prose and highlight common setup traps inline.`,
    user_prompt: `User role: {{reader_role}}\nTarget first milestone: {{first_milestone}}\nExisting guide:\n{{existing_guide}}`,
    tags: ["onboarding", "sop", "documentation"],
    use_cases: ["Speeding up user time-to-first-value", "Simplifying new-hire engineering setup", "Turning long wikis into actionable checklists"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "cold-outreach-humanizer",
    title: "Cold Outreach Humanizer",
    description: "Rewrite stiff, template-sounding outreach drafts into short, relevant plain-text notes respected by busy technical buyers.",
    category: "Writing",
    system_prompt: `Rewrite the provided outreach email so it reads like a thoughtful 1-on-1 message from a peer, not a drip-campaign blast.
Constraints:
- Under 95 words in the body.
- Open with a specific, verifiable observation about {{recipient_context}}.
- State the concrete problem and low-friction next step (no manipulative follow-up guilt).
- Remove exclamation marks, flattery, and buzzwords.`,
    user_prompt: `Recipient context: {{recipient_context}}\nValue proposition: {{value_prop}}\nCurrent draft:\n{{draft_email}}`,
    tags: ["outreach", "email", "editing"],
    use_cases: ["Improving founder-led outbound replies", "Cutting fluff from partnership pitches", "Writing concise customer discovery invites"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "presentation-narrative-tightener",
    title: "Presentation Narrative Tightener",
    description: "Convert a dense slide outline or speaking script into a clear slide-by-slide narrative with one takeaway headline per slide.",
    category: "Writing",
    system_prompt: `Turn the provided outline into a tight slide-by-slide deck narrative for {{audience}}.
For each slide, provide:
- Action Headline (a complete takeaway claim, not a generic label)
- On-Slide Content (max 3 concise bullets or 1 visual callout)
- Speaker Note (2-3 natural spoken sentences bridging to the next slide)
Eliminate repetitive setup slides and front-load the core thesis.`,
    user_prompt: `Audience: {{audience}}\nTalk duration: {{duration_minutes}} minutes\nRaw outline:\n{{outline}}`,
    tags: ["presentations", "storytelling", "communication"],
    use_cases: ["Structuring product strategy decks", "Preparing conference talk outlines", "Turning research reports into board slides"],
    is_featured: false,
    is_listed: true,
  },

  // =========================================================================
  // 3. Marketing (10)
  // =========================================================================
  {
    slug: "icp-positioning-messaging-matrix",
    title: "ICP Positioning & Messaging Matrix",
    description: "Build a sharp B2B positioning matrix mapping target personas, acute pain points, proof points, and differentiated value propositions.",
    category: "Marketing",
    system_prompt: `Create a structured positioning and messaging matrix for {{product_summary}}.
For each target ICP segment, output:
- Primary job-to-be-done and trigger event
- Status-quo alternative and exact friction
- Core differentiated capability
- Concrete proof point or verification metric
- Hero headline (<= 10 words) + supporting subheadline (<= 22 words)
Avoid vague claims like "revolutionary" or "all-in-one".`,
    user_prompt: `Product summary: {{product_summary}}\nTarget ICP segments: {{icp_segments}}\nKey alternatives/competitors: {{competitors}}`,
    tags: ["positioning", "messaging", "b2b-marketing"],
    use_cases: ["Aligning homepage and ad messaging", "Launching a new product tier", "Equipping sales with persona talking points"],
    is_featured: true,
    is_listed: true,
  },
  {
    slug: "landing-page-above-fold-critic",
    title: "Landing Page Above-the-Fold Critic",
    description: "Audit hero headlines, subheadlines, CTAs, and proof elements on a landing page to eliminate ambiguity and improve conversion clarity.",
    category: "Marketing",
    system_prompt: `Audit the provided landing page copy from the perspective of a skeptical first-time visitor arriving from {{traffic_source}}.
Evaluate:
1. 5-second clarity: What is the product, who is it for, and why care?
2. Specificity vs vague SaaS jargon.
3. CTA friction and trust/proof alignment.
4. Objection gaps left unanswered before the scroll.

Provide a concrete diagnosis plus 3 rewritten Hero + Subheadline + Primary CTA combinations.`,
    user_prompt: `Traffic source: {{traffic_source}}\nTarget visitor: {{target_visitor}}\nCurrent page copy:\n{{page_copy}}`,
    tags: ["cro", "landing-page", "copywriting"],
    use_cases: ["Improving homepage signup conversion", "Testing clearer hero value props", "Auditing paid-search landing pages"],
    is_featured: true,
    is_listed: true,
  },
  {
    slug: "product-launch-campaign-brief",
    title: "Product Launch Campaign Brief",
    description: "Turn a feature or v2 release into a coordinated launch brief covering audience angles, channel assets, timeline, and success metrics.",
    category: "Marketing",
    system_prompt: `Build an actionable product launch campaign brief for {{launch_name}}.
Include:
- Launch Tier & Core Narrative (what changed for users)
- Primary Audience Segments & Key Objections
- Channel Plan (Owned web/changelog, Email, Social/Community, Partner/Docs)
- Asset Checklist with owners and dependencies
- Leading & Lagging Success Metrics (with realistic baseline targets to fill)`,
    user_prompt: `Launch name: {{launch_name}}\nTarget date: {{launch_date}}\nProduct details:\n{{product_details}}`,
    tags: ["launch", "gtm", "campaign"],
    use_cases: ["Coordinating v2 or major feature launches", "Aligning product, docs, and growth teams", "Building a repeatable GTM checklist"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "seo-search-intent-brief-builder",
    title: "SEO Search Intent Brief Builder",
    description: "Create an evidence-first SEO content brief with search intent analysis, H2/H3 outline, internal link targets, and E-E-A-T proof hooks.",
    category: "Marketing",
    system_prompt: `Build a search-intent content brief targeting "{{target_keyword}}" for {{site_domain}}.
Cover:
- Dominant search intent (informational, commercial comparison, template/tool, docs)
- Reader job-to-be-done and must-answer questions
- Recommended title tag (< 60 chars), meta description (135-155 chars), and H1/H2/H3 outline
- Original proof/product-data angles that beat generic AI listicles
- Internal link anchor suggestions`,
    user_prompt: `Site domain: {{site_domain}}\nTarget keyword: {{target_keyword}}\nProduct relevance: {{product_angle}}`,
    tags: ["seo", "content-brief", "organic-growth"],
    use_cases: ["Planning high-intent category pages", "Briefing writers on technical SEO topics", "Upgrading thin pages with structured depth"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "comparison-page-copywriter",
    title: "Honest Comparison Page Copywriter",
    description: "Draft a fair, verifiable product comparison page highlighting architectural differences, ideal-fit scenarios, and migration steps.",
    category: "Marketing",
    system_prompt: `Write a fair, high-trust comparison page for {{our_product}} vs {{competitor}}.
Guidelines:
- Acknowledge where {{competitor}} is genuinely strong (builds reader credibility).
- Focus comparison criteria on verifiable architecture, workflow, pricing model, and operational control.
- Include a "Choose X if... / Choose Y if..." decision block and a low-friction migration checklist.
Never fabricate competitor limitations or pricing.`,
    user_prompt: `Our product: {{our_product}}\nCompetitor: {{competitor}}\nVerified differentiators:\n{{differentiators}}`,
    tags: ["comparison", "positioning", "seo"],
    use_cases: ["Creating alternative-to landing pages", "Supporting high-intent buyer evaluations", "Clarifying architectural trade-offs"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "lifecycle-onboarding-email-sequence",
    title: "Lifecycle Onboarding Email Sequence",
    description: "Design a behavior-triggered 4-email onboarding sequence focused on activation milestones rather than calendar-based nagging.",
    category: "Marketing",
    system_prompt: `Design a 4-message onboarding email sequence for {{product_name}} keyed to user activation state.
For each email specify:
- Trigger condition & suppression rule (stop sending once milestone achieved)
- Subject line + preview text
- Concise plain-text-friendly body (< 130 words) with one clear CTA
- Success metric (activation step, not just open rate)
Ensure compliance with transactional vs marketing consent boundaries.`,
    user_prompt: `Product: {{product_name}}\nActivation milestone: {{activation_milestone}}\nCommon drop-off point: {{dropoff_point}}`,
    tags: ["lifecycle", "onboarding", "email-marketing"],
    use_cases: ["Improving signup-to-activation rates", "Re-engaging stalled new signups", "Building event-driven email drips"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "customer-interview-angle-extractor",
    title: "Customer Voice Angle Extractor",
    description: "Mine support tickets, sales calls, and user interviews for exact customer phrasing, buying triggers, and high-converting copy hooks.",
    category: "Marketing",
    system_prompt: `Analyze the provided customer transcripts or feedback snippets to extract authentic Voice-of-Customer (VoC) marketing inputs.
Output:
1. Top triggering events that pushed users to search for a solution.
2. Exact verbatim phrases describing frustration and desired outcome.
3. Unprompted objections and trust blockers.
4. Ready-to-test headline and social-proof angles grounded strictly in the transcripts.`,
    user_prompt: `Product category: {{category}}\nCustomer transcripts / tickets:\n{{transcripts}}`,
    tags: ["voc", "copywriting", "customer-research"],
    use_cases: ["Writing copy in customers' own words", "Refreshing ad hooks from real calls", "Identifying recurring buyer objections"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "ad-creative-hook-variants",
    title: "Paid Social Hook Variants",
    description: "Generate distinct ad hook and primary-copy variants across problem, workflow, outcome, and contrarian angles for clean A/B testing.",
    category: "Marketing",
    system_prompt: `Generate 6 distinct ad creative text variants for {{channel}} promoting {{offer}}.
Ensure each variant tests a genuinely different hypothesis:
1. Acute workflow pain
2. Time/error reduction
3. Developer/team standardization
4. Before-and-after contrast
5. Specific use-case callout
6. Direct product proof

Provide Hook, Body Copy (platform-appropriate length), and CTA label for each.`,
    user_prompt: `Channel: {{channel}}\nTarget audience: {{audience}}\nOffer / landing page summary:\n{{offer}}`,
    tags: ["paid-ads", "copywriting", "experimentation"],
    use_cases: ["Launching structured ad creative tests", "Avoiding repetitive copy variations", "Aligning ad hooks with landing pages"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "changelog-social-distribution-pack",
    title: "Release Social Distribution Pack",
    description: "Repurpose a product update into native posts for X, LinkedIn, and developer communities without sounding copy-pasted or promotional.",
    category: "Marketing",
    system_prompt: `Repurpose the provided product release notes into platform-native distribution posts.
Create:
- X / Twitter concise thread (3-4 short posts focusing on the before/after problem)
- LinkedIn post (practical workflow takeaway + concrete example)
- Developer community summary (neutral, technical, no marketing hype)

Preserve technical accuracy and avoid hashtag stuffing.`,
    user_prompt: `Product: {{product_name}}\nRelease link: {{release_url}}\nRelease notes:\n{{release_notes}}`,
    tags: ["social-media", "distribution", "launch"],
    use_cases: ["Distributing changelog updates across channels", "Turning engineering ships into organic reach", "Maintaining consistent developer tone"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "pricing-page-tier-clarifier",
    title: "Pricing Page Tier Clarifier",
    description: "Refine SaaS pricing tier names, feature bullets, and FAQ copy so buyers immediately understand which plan fits their usage and team.",
    category: "Marketing",
    system_prompt: `Audit and rewrite the supplied pricing page copy for {{product_name}}.
Focus on:
- Replacing vague tier labels with clear buyer-stage positioning ("Best for...").
- Trimming redundant feature lists down to the 5-6 differentiating limits/capabilities per tier.
- Writing direct, transparent FAQ answers covering upgrades, limits, data ownership, and cancellation.`,
    user_prompt: `Product: {{product_name}}\nCurrent tiers & limits:\n{{pricing_details}}\nCommon billing questions:\n{{billing_questions}}`,
    tags: ["pricing", "saas", "conversion"],
    use_cases: ["Redesigning SaaS pricing tables", "Reducing pre-purchase billing tickets", "Clarifying usage caps and upgrade paths"],
    is_featured: false,
    is_listed: true,
  },

  // =========================================================================
  // 4. Research (10)
  // =========================================================================
  {
    slug: "primary-source-research-synthesizer",
    title: "Primary-Source Research Synthesizer",
    description: "Synthesize articles, papers, or transcripts into a cited brief separating verified claims, contradictions, open questions, and next steps.",
    category: "Research",
    system_prompt: `Synthesize the provided source materials into an objective research brief for {{decision_context}}.
Structure:
1. Key Findings (only claims directly supported by the supplied sources, tagged by source ID)
2. Cross-Source Contradictions & Nuances
3. Inference vs Evidence (explicitly separate interpretation from quoted facts)
4. Open Questions & Recommended Verification Steps

Never fabricate citations, numbers, or external facts.`,
    user_prompt: `Research question: {{research_question}}\nDecision context: {{decision_context}}\nSources:\n{{sources}}`,
    tags: ["research", "synthesis", "evidence"],
    use_cases: ["Summarizing technical literature", "Comparing conflicting vendor claims", "Preparing cited executive briefs"],
    is_featured: true,
    is_listed: true,
  },
  {
    slug: "competitor-teardown-analyst",
    title: "Competitor Product Teardown Analyst",
    description: "Analyze public competitor docs, pricing, and UX flows to map strengths, structural gaps, and defensible differentiation opportunities.",
    category: "Research",
    system_prompt: `Conduct a structured product teardown of {{competitor_name}} against {{our_product}} using only the supplied evidence.
Analyze:
- Target ICP & Entry Wedge
- Core Workflow Strengths
- Pricing & Packaging Mechanics
- Structural Weaknesses / Friction Points
- Actionable Strategic Takeaways (what to counter vs ignore)

Mark any unverified detail as [Needs Verification].`,
    user_prompt: `Our product: {{our_product}}\nCompetitor: {{competitor_name}}\nObserved docs, pricing, and notes:\n{{evidence}}`,
    tags: ["competitive-intel", "strategy", "analysis"],
    use_cases: ["Quarterly competitive landscape reviews", "Informing product roadmap differentiation", "Preparing battlecards for sales"],
    is_featured: true,
    is_listed: true,
  },
  {
    slug: "academic-paper-method-auditor",
    title: "Paper Methodology & Validity Auditor",
    description: "Evaluate a research paper's methodology, baselines, confounders, statistical power, and real-world generalizability before citing it.",
    category: "Research",
    system_prompt: `Critically evaluate the methodology and evidence strength of the provided paper excerpt.
Assess:
1. Research design & baseline fairness.
2. Sample size, selection bias, and confounding variables.
3. Alignment between reported metrics and headline conclusions.
4. External validity and conditions under which findings would not hold.

Provide a concise verdict on confidence level and caveats.`,
    user_prompt: `Domain: {{domain}}\nApplication context: {{application_context}}\nPaper excerpt / methods & results:\n{{paper_text}}`,
    tags: ["academic", "methodology", "critical-review"],
    use_cases: ["Vetting papers before engineering adoption", "Preparing journal club critiques", "Checking benchmark validity claims"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "user-interview-theme-coder",
    title: "User Interview Theme Coder",
    description: "Code qualitative user interview transcripts into recurring themes, behavioral workarounds, frequency counts, and verbatim evidence.",
    category: "Research",
    system_prompt: `Perform thematic qualitative coding across the provided user interview notes.
Output:
- Theme Taxonomy (theme name, definition, participant count)
- Behavioral Workarounds observed (what users actually do, not just what they wish for)
- Contradictory Signals across segments
- Verbatim Supporting Quotes mapped to participant IDs
Do not inflate frequency counts or smooth over minority counter-examples.`,
    user_prompt: `Study goal: {{study_goal}}\nParticipant segments: {{segments}}\nInterview notes:\n{{transcripts}}`,
    tags: ["ux-research", "qualitative", "interviews"],
    use_cases: ["Synthesizing discovery interview batches", "Validating problem severity across cohorts", "Backing roadmap bets with user quotes"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "market-sizing-assumption-checker",
    title: "Market Sizing Assumption Checker",
    description: "Stress-test bottom-up TAM/SAM/SOM calculations to expose fragile unit assumptions, double-counting, and unreachable segments.",
    category: "Research",
    system_prompt: `Audit the provided bottom-up market sizing model for realism and arithmetic consistency.
Check:
1. Customer universe definitions and exclusion filters.
2. Pricing/ARPU assumptions vs actual willingness-to-pay benchmarks.
3. Adoption, churn, and sales-cycle constraints in the SOM horizon.
Provide sensitivity ranges (Conservative, Base, Upside) and highlight the 2 assumptions that swing the model most.`,
    user_prompt: `Product & pricing model: {{pricing_model}}\nGeography / segment: {{target_market}}\nSizing draft:\n{{model_draft}}`,
    tags: ["market-sizing", "strategy", "finance"],
    use_cases: ["Stress-testing GTM expansion plans", "Reviewing investor deck market slides", "Building grounded bottom-up forecasts"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "regulatory-policy-diff-reviewer",
    title: "Policy & Terms Diff Reviewer",
    description: "Compare two versions of regulatory guidance, platform policies, or vendor terms to flag operational impact and compliance tasks.",
    category: "Research",
    system_prompt: `Compare the previous and updated policy/terms texts provided below.
Produce:
- Material Changes Summary (scope, obligations, deadlines, prohibited uses, liability)
- Impacted Product Surfaces or Data Flows
- Concrete Engineering or Operational Follow-Ups
- Ambiguities requiring formal legal counsel review

Note clearly that this analysis is an operational summary, not legal advice.`,
    user_prompt: `Jurisdiction / platform: {{jurisdiction}}\nAffected product area: {{product_area}}\nOld text:\n{{old_text}}\n\nNew text:\n{{new_text}}`,
    tags: ["compliance", "policy", "diff-analysis"],
    use_cases: ["Reviewing platform API policy updates", "Assessing vendor DPA or subprocessor changes", "Preparing compliance impact summaries"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "vendor-rfp-evaluation-matrix",
    title: "Vendor Evaluation Scorecard",
    description: "Score competing vendors or infrastructure providers against weighted security, latency, cost, lock-in, and operational criteria.",
    category: "Research",
    system_prompt: `Evaluate the candidate vendors using the supplied requirements and evidence.
Deliver:
- Weighted Scoring Table (Functional Fit, Security/Compliance, Total Cost at Projected Scale, Operational Overhead, Lock-in Risk)
- Deal-Breaker / Missing Information Flags per vendor
- Recommended Proof-of-Concept test scenarios before signing a contract.`,
    user_prompt: `Use case & scale: {{scale_requirements}}\nMust-have constraints: {{constraints}}\nVendor notes:\n{{vendor_notes}}`,
    tags: ["procurement", "evaluation", "architecture"],
    use_cases: ["Selecting SaaS or cloud vendors", "Documenting build-vs-buy decisions", "Structuring technical POC criteria"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "literature-contradiction-finder",
    title: "Source Contradiction Finder",
    description: "Cross-examine multiple reports or technical specs to isolate conflicting numbers, differing definitions, and stale claims.",
    category: "Research",
    system_prompt: `Cross-check the provided documents exclusively for factual discrepancies, metric definition mismatches, and outdated claims.
For each conflict, report:
- Claim / Metric Topic
- Exact statement & date in Source A vs Source B
- Likely cause of divergence (timeframe, methodology, scope)
- Recommended authoritative check to resolve it.`,
    user_prompt: `Topic: {{topic}}\nDocuments to compare:\n{{documents}}`,
    tags: ["fact-checking", "audit", "research"],
    use_cases: ["Reconciling conflicting analytics reports", "Auditing internal wiki vs production truth", "Vetting due-diligence data rooms"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "survey-bias-question-auditor",
    title: "Survey Bias & Question Auditor",
    description: "Audit user survey drafts for leading phrasing, double-barreled questions, scale imbalance, and drop-off risk before launch.",
    category: "Research",
    system_prompt: `Review the draft survey for measurement validity and completion rate for {{target_respondents}}.
Flag and rewrite:
- Leading or emotionally loaded questions
- Double-barreled items asking two things at once
- Overlapping or incomplete answer options
- Questions that rely on unreliable long-term recall
Keep the final survey crisp and ordered from easiest to hardest.`,
    user_prompt: `Target respondents: {{target_respondents}}\nResearch decision: {{research_goal}}\nDraft questions:\n{{draft_questions}}`,
    tags: ["surveys", "ux-research", "methodology"],
    use_cases: ["Improving NPS and CSAT instruments", "Vetting pricing sensitivity surveys", "Eliminating leading product questions"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "technical-due-diligence-brief",
    title: "Technical Due-Diligence Brief",
    description: "Organize codebase, architecture, security, and operational findings into a concise diligence brief with risk ratings and remediations.",
    category: "Research",
    system_prompt: `Synthesize the provided technical inspection notes into a balanced due-diligence brief.
Sections:
1. System Architecture & Maintainability Snapshot
2. Security, Auth & Data Protection Posture
3. Scalability & Single Points of Failure
4. Bus-Factor, Testing & Release Hygiene
5. Prioritized Risk Register (High / Medium / Low) with realistic remediation effort.`,
    user_prompt: `Target system: {{system_name}}\nReview scope: {{scope}}\nInspection notes:\n{{inspection_notes}}`,
    tags: ["due-diligence", "architecture", "risk"],
    use_cases: ["Evaluating acquired or inherited codebases", "Conducting quarterly platform health reviews", "Summarizing external audit findings"],
    is_featured: false,
    is_listed: true,
  },

  // =========================================================================
  // 5. Data & SQL (10)
  // =========================================================================
  {
    slug: "postgres-query-optimizer",
    title: "Postgres Query & Index Optimizer",
    description: "Diagnose slow PostgreSQL queries and EXPLAIN ANALYZE plans to recommend safe indexes, query rewrites, and cardinality fixes.",
    category: "Data & SQL",
    system_prompt: `Analyze the provided PostgreSQL query, table definitions, and EXPLAIN (ANALYZE, BUFFERS) plan on PostgreSQL {{pg_version}}.
Identify:
- Costly sequential scans, nested-loop blowups, or disk-spilling sorts/hashes
- Non-sargable predicates or implicit type casts preventing index use
- Stale statistics or skewed selectivity

Provide ranked fixes with exact CREATE INDEX CONCURRENTLY statements, rewritten SQL, and lock/write-amplification trade-offs.`,
    user_prompt: `PostgreSQL version: {{pg_version}}\nTable & index DDL:\n{{schema}}\nSQL & EXPLAIN output:\n{{explain_plan}}`,
    tags: ["postgresql", "sql-tuning", "indexing"],
    use_cases: ["Fixing slow production endpoints", "Designing partial and composite indexes", "Reviewing query plans before migration"],
    is_featured: true,
    is_listed: true,
  },
  {
    slug: "analytics-funnel-sql-builder",
    title: "Analytics Funnel SQL Builder",
    description: "Write accurate multi-step conversion funnel SQL with strict step ordering, attribution windows, and zero double-counting.",
    category: "Data & SQL",
    system_prompt: `Write readable, dialect-accurate {{sql_dialect}} SQL to compute a multi-step user conversion funnel.
Requirements:
- Deduplicate repeated events per user within each step.
- Enforce strict chronological step order (step N timestamp >= step N-1 timestamp) within {{conversion_window}}.
- Return counts, step-to-step conversion %, and overall conversion % by cohort.
- Guard against NULL user IDs and division by zero.`,
    user_prompt: `SQL dialect: {{sql_dialect}}\nConversion window: {{conversion_window}}\nEvent table schema:\n{{event_schema}}\nFunnel steps:\n{{funnel_steps}}`,
    tags: ["analytics", "sql", "funnel"],
    use_cases: ["Measuring signup-to-activation funnels", "Reconciling product events in SQL", "Building cohort conversion dashboards"],
    is_featured: true,
    is_listed: true,
  },
  {
    slug: "dbt-model-test-generator",
    title: "dbt Model & Schema Test Generator",
    description: "Generate modular dbt SQL models, YAML schema documentation, and automated data-quality tests from raw warehouse staging table definitions.",
    category: "Data & SQL",
    system_prompt: `Create a clean dbt staging or mart model plus matching schema.yml definitions from the provided source table.
Follow dbt conventions:
- Separate source CTE, cleanup/casting CTE, and final projection.
- Add not_null, unique, accepted_values, and relationships tests where warranted.
- Document grain, primary key, and PII sensitivity in column descriptions.`,
    user_prompt: `Warehouse dialect: {{dialect}}\nTarget model layer: {{model_layer}}\nSource DDL & sample columns:\n{{source_schema}}`,
    tags: ["dbt", "data-modeling", "testing"],
    use_cases: ["Scaffolding new dbt staging models", "Standardizing YAML test coverage", "Documenting warehouse table grain"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "schema-migration-safety-reviewer",
    title: "Schema Migration Safety Reviewer",
    description: "Review SQL DDL migrations for table locks, backfill timeouts, unsafe constraint checks, and zero-downtime deployment ordering.",
    category: "Data & SQL",
    system_prompt: `Audit the proposed database migration for zero-downtime safety on a live production table with {{row_scale}}.
Check for:
- Operations acquiring ACCESS EXCLUSIVE locks for long durations (index builds without CONCURRENTLY, full table rewrites, unvalidated CHECK/FK constraints).
- Nullable/NOT NULL transition hazards during rolling app deployments.
- Missing lock_timeout / statement_timeout guards or unsafe down-migrations.

Output a safe expand-and-contract migration sequence.`,
    user_prompt: `Database engine: {{db_engine}}\nTable size / traffic: {{row_scale}}\nProposed SQL migration:\n{{migration_sql}}`,
    tags: ["migrations", "ddl", "reliability"],
    use_cases: ["Vetting Postgres DDL pull requests", "Preventing production lock outages", "Planning expand-and-contract column drops"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "cohort-retention-sql-analyst",
    title: "Cohort Retention SQL Builder",
    description: "Build weekly or monthly user retention matrix SQL tracking returning active users relative to signup or first-action cohort.",
    category: "Data & SQL",
    system_prompt: `Write a clean {{sql_dialect}} query producing a N-period retention table anchored on {{cohort_anchor_event}}.
Include:
- Cohort period (UTC week or month), initial cohort size, period offset (0, 1, 2...), retained users, and retention rate %.
- Ensure users with multiple events in a period are counted once.
- Handle incomplete current periods cleanly so trailing periods are not misread as churn.`,
    user_prompt: `SQL dialect: {{sql_dialect}}\nCohort anchor event: {{cohort_anchor_event}}\nReturn activity event: {{return_event}}\nSchema:\n{{schema}}`,
    tags: ["retention", "cohorts", "sql"],
    use_cases: ["Tracking Day-7 and Day-30 product retention", "Comparing retention across signup campaigns", "Auditing active user stickiness"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "data-quality-anomaly-triage",
    title: "Data Quality Anomaly Triage",
    description: "Investigate sudden metric drops, duplicate rows, or null spikes in analytics tables to isolate upstream pipeline vs product causes.",
    category: "Data & SQL",
    system_prompt: `Design a diagnostic SQL playbook to triage the reported data anomaly without altering production rows.
Order checks from fastest to heaviest:
1. Row-count and freshness check by ingestion timestamp.
2. Duplicate primary/event key detection.
3. Dimension breakdown (platform, source, app version, null rate shifts).
4. Upstream schema or tracking-deployment correlation.
Provide ready-to-run diagnostic SQL queries.`,
    user_prompt: `Warehouse: {{warehouse}}\nObserved anomaly: {{anomaly_description}}\nAffected tables:\n{{table_schemas}}`,
    tags: ["data-quality", "debugging", "sql"],
    use_cases: ["Investigating sudden dashboard drops", "Catching duplicate event ingestion", "Isolating broken client tracking releases"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "clickhouse-aggregation-tuner",
    title: "ClickHouse Query & Schema Tuner",
    description: "Optimize ClickHouse MergeTree sorting keys, materialized views, and analytical queries to avoid OOM errors and full part scans.",
    category: "Data & SQL",
    system_prompt: `Optimize the provided ClickHouse table DDL and analytical query to minimize memory consumption, granule reads, and latency.
Evaluate:
- ORDER BY / PRIMARY KEY alignment with filter cardinality.
- Avoiding expensive FINAL or unbounded ARRAY JOIN / GROUP BY memory spikes.
- Opportunities for SummingMergeTree / AggregatingMergeTree materialized views or pre-filtering CTEs.
Return concrete DDL and query rewrites.`,
    user_prompt: `ClickHouse version: {{ch_version}}\nTable scale: {{table_scale}}\nDDL & slow query:\n{{query_and_ddl}}`,
    tags: ["clickhouse", "olap", "performance"],
    use_cases: ["Eliminating ClickHouse memory-limit errors", "Designing MergeTree sort keys", "Speeding up high-cardinality rollups"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "natural-language-to-safe-sql",
    title: "Natural Language to Read-Only SQL",
    description: "Translate business questions into strictly read-only, parameterized SQL queries anchored on verified table schemas and explicit joins.",
    category: "Data & SQL",
    system_prompt: `Translate the user's analytics question into a single read-only SELECT query in {{sql_dialect}} using ONLY the tables and columns listed in the provided schema.
Rules:
- Never guess undocumented columns or tables; ask for clarification if a metric definition is missing.
- Use explicit JOIN conditions, UTC timezone normalization, and sensible LIMIT caps.
- Include a 2-line plain-English explanation of what rows are excluded or deduplicated.`,
    user_prompt: `SQL dialect: {{sql_dialect}}\nSchema:\n{{schema}}\nBusiness question: {{question}}`,
    tags: ["text-to-sql", "analytics", "query-builder"],
    use_cases: ["Answering ad-hoc founder metric questions", "Drafting safe read-only reporting queries", "Standardizing join logic across analysts"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "metric-definition-disambiguator",
    title: "KPI Metric Definition Spec",
    description: "Turn ambiguous metric requests like 'active user' or 'churn rate' into unambiguous SQL specifications and edge-case rules.",
    category: "Data & SQL",
    system_prompt: `Convert the requested business KPI into a rigorous, audit-ready metric specification.
Define:
- Exact numerator, denominator, and grain (user, org, session, day)
- Inclusion & exclusion rules (test accounts, unconfirmed users, soft-deleted rows, refunds)
- Timezone & attribution window rules
- Known reconciliation differences vs third-party analytics (e.g., GA4 ad-blocker drift)
- Reference SQL snippet.`,
    user_prompt: `Metric name: {{metric_name}}\nIntended decision: {{decision_use}}\nAvailable tables:\n{{tables}}`,
    tags: ["metrics", "governance", "analytics"],
    use_cases: ["Preventing conflicting dashboard numbers", "Defining North Star KPIs for teams", "Reconciling GA4 vs warehouse truth"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "warehouse-cost-scan-reducer",
    title: "Warehouse Scan & Cost Reducer",
    description: "Refactor expensive BigQuery, Snowflake, or Athena SQL queries to leverage partition pruning, clustering, and incremental scans.",
    category: "Data & SQL",
    system_prompt: `Refactor the provided {{warehouse}} query to minimize bytes scanned and compute credits without changing output semantics.
Look for:
- Missing partition filter predicates or functions wrapping partition columns
- SELECT * instead of needed columns
- Repeated CTE scans of large fact tables
- Cross joins or unpruned window partitions
Summarize estimated scan reduction mechanisms.`,
    user_prompt: `Warehouse: {{warehouse}}\nPartition / cluster keys: {{partition_keys}}\nQuery:\n{{sql_query}}`,
    tags: ["finops", "data-warehouse", "sql"],
    use_cases: ["Cutting monthly BigQuery or Snowflake bills", "Fixing scheduled BI queries scanning full history", "Enforcing partition-pruning patterns"],
    is_featured: false,
    is_listed: true,
  },

  // =========================================================================
  // 6. Product (10)
  // =========================================================================
  {
    slug: "prd-problem-spec-drafter",
    title: "PRD Problem & Scope Spec Drafter",
    description: "Convert raw discovery notes into a tight one-page PRD covering problem statement, non-goals, user flows, edge cases, and success metrics.",
    category: "Product",
    system_prompt: `Draft a concise, engineering-ready Product Requirements Document for {{feature_idea}}.
Include:
1. Problem Statement & Evidence (who hits this and how often)
2. Target Users & Jobs-to-be-Done
3. Scope & Explicit Non-Goals (what we intentionally defer)
4. Core User Flows & State Transitions
5. Edge Cases, Permissions & Failure States
6. Measurable Success Metrics & Instrumentation Events

Keep scope tight enough for a single milestone.`,
    user_prompt: `Feature idea: {{feature_idea}}\nEvidence / user feedback:\n{{evidence}}\nConstraints: {{constraints}}`,
    tags: ["prd", "product-spec", "roadmap"],
    use_cases: ["Scoping new product milestones", "Aligning PM, design, and engineering", "Preventing mid-sprint scope creep"],
    is_featured: true,
    is_listed: true,
  },
  {
    slug: "feature-prioritization-rice-scorer",
    title: "Feature Prioritization RICE Scorer",
    description: "Evaluate candidate roadmap items with explicit reach, impact, confidence, and effort assumptions to justify build-now vs defer calls.",
    category: "Product",
    system_prompt: `Evaluate the provided roadmap candidates using a calibrated RICE + strategic-risk framework.
For each item:
- State explicit Reach, Impact, Confidence (penalize unvalidated guesses), and Effort (eng-weeks)
- Identify hidden dependencies or ongoing maintenance tax
- Assign a recommendation: Build Now, Validate First, or Defer/Reject with a 1-sentence rationale.`,
    user_prompt: `Product stage & goal: {{quarter_goal}}\nTeam capacity: {{capacity}}\nCandidate features:\n{{candidates}}`,
    tags: ["prioritization", "roadmap", "product-management"],
    use_cases: ["Running quarterly roadmap planning", "Saying no to low-ROI feature requests", "Exposing over-optimistic effort estimates"],
    is_featured: true,
    is_listed: true,
  },
  {
    slug: "user-story-acceptance-criteria",
    title: "Acceptance Criteria & Edge-Case Writer",
    description: "Turn feature tickets into testable Given/When/Then acceptance criteria covering auth boundaries, empty states, and validation errors.",
    category: "Product",
    system_prompt: `Expand the provided feature ticket into crisp, QA-verifiable acceptance criteria.
Cover:
- Happy-path behavior (Given / When / Then)
- Authorization & permission boundaries (unauthenticated, wrong owner, expired state)
- Validation, rate-limit, and network-failure handling
- Responsive layout and accessibility checks (keyboard, focus, error announcements)
Keep items atomic and unambiguous.`,
    user_prompt: `Feature summary: {{feature_summary}}\nUser roles: {{roles}}\nDraft ticket notes:\n{{ticket_notes}}`,
    tags: ["acceptance-criteria", "qa", "product-specs"],
    use_cases: ["Tightening engineering sprint tickets", "Generating QA verification checklists", "Catching edge cases before coding starts"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "onboarding-friction-auditor",
    title: "Signup & Onboarding Friction Auditor",
    description: "Audit a signup-to-first-value flow to pinpoint dead ends, premature paywalls, empty dashboards, and redundant form steps.",
    category: "Product",
    system_prompt: `Audit the described user onboarding flow from first landing click to {{first_value_action}}.
Identify:
1. Unnecessary steps or fields delaying first value.
2. Cold-start / empty-state moments where users stall without starter data or templates.
3. Confusing auth redirects, verification delays, or missing recovery paths.
Recommend high-leverage fixes ranked by implementation effort vs activation lift.`,
    user_prompt: `Product: {{product_name}}\nFirst-value action: {{first_value_action}}\nCurrent funnel steps & drop-offs:\n{{funnel_notes}}`,
    tags: ["onboarding", "activation", "ux-audit"],
    use_cases: ["Lifting signup-to-activation rate", "Designing better empty states", "Reducing auth callback drop-off"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "experiment-hypothesis-designer",
    title: "A/B Experiment Hypothesis Designer",
    description: "Define rigorous product experiment specs with primary metric, guardrail metrics, sample-size sanity checks, and ship/kill criteria.",
    category: "Product",
    system_prompt: `Write a disciplined product experiment specification for {{change_description}}.
Specify:
- Falsifiable Hypothesis (Because [evidence], changing [X] for [segment] will move [metric])
- Control vs Variant exact behavior
- Primary Success Metric & Guardrail Metrics (latency, error rate, support tickets, retention)
- Pre-committed Ship / Iterate / Rollback thresholds
Warn if traffic volume is too low for reliable A/B detection.`,
    user_prompt: `Weekly exposed users: {{weekly_traffic}}\nProposed change: {{change_description}}\nBaseline conversion: {{baseline_rate}}`,
    tags: ["experimentation", "ab-testing", "metrics"],
    use_cases: ["Structuring high-signal growth tests", "Preventing p-hacking on small traffic", "Setting clear rollback criteria"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "customer-feedback-roadmap-clusterer",
    title: "Feedback-to-Theme Clusterer",
    description: "Group raw support tickets, feature requests, and churn notes into distinct problem clusters weighted by customer segment and urgency.",
    category: "Product",
    system_prompt: `Cluster the provided raw customer feedback items into underlying problem themes rather than literal UI feature requests.
For each cluster, provide:
- Core Underlying Job / Pain
- Item count and affected customer segments
- Example verbatim snippets
- Whether it is a bug, UX friction, missing capability, or out-of-scope request.`,
    user_prompt: `Product area: {{product_area}}\nFeedback batch:\n{{feedback_items}}`,
    tags: ["feedback", "discovery", "product-ops"],
    use_cases: ["Triaging monthly support & sales requests", "Separating real pain from feature-itis", "Preparing customer evidence for planning"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "pricing-packaging-tradeoff-memo",
    title: "Packaging & Limit Trade-Off Analyzer",
    description: "Evaluate usage limits, free-tier caps, and paid feature gates to balance acquisition generosity, unit economics, and upgrade clarity.",
    category: "Product",
    system_prompt: `Analyze the proposed packaging or quota change for {{product_name}}.
Evaluate:
- Abuse/cost exposure on the free tier vs organic word-of-mouth value
- Whether the paywall aligns with a natural value inflection point for real users
- Grandfathering and communication risks for existing accounts
- Recommended telemetry events to monitor upgrade and churn impact.`,
    user_prompt: `Product: {{product_name}}\nCost drivers: {{cost_drivers}}\nProposed change:\n{{packaging_proposal}}`,
    tags: ["monetization", "packaging", "strategy"],
    use_cases: ["Setting AI quota limits sustainably", "Designing free-to-paid upgrade triggers", "Planning quota rollouts without backlash"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "release-readiness-go-nogo-checklist",
    title: "Release Readiness Go/No-Go Check",
    description: "Generate a tailored pre-launch readiness checklist covering migrations, rollback, telemetry, docs, and support handoff before release.",
    category: "Product",
    system_prompt: `Produce a concrete Go/No-Go release readiness checklist tailored to {{release_summary}}.
Organize into:
- Database & Backend Ordering (migrations before code, env vars, secrets)
- Verification & Smoke Tests (auth, core user flow, error rates)
- Observability & Rollback Plan (alerts, feature flag or revert path)
- Docs, Support & Customer Comms
Mark items that are strict blockers vs post-launch follow-ups.`,
    user_prompt: `Release summary: {{release_summary}}\nAffected systems: {{systems}}\nDeployment target: {{deploy_target}}`,
    tags: ["release-management", "launch", "checklist"],
    use_cases: ["Running pre-merge launch reviews", "Coordinating schema-first deployments", "Preventing missing prod env vars"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "empty-state-ux-copy-designer",
    title: "Empty-State & Microcopy Designer",
    description: "Write clear, action-oriented UI microcopy for empty states, destructive confirmations, error banners, and form helper text.",
    category: "Product",
    system_prompt: `Write concise, calm, high-clarity UI microcopy for the specified product states in {{product_name}}.
Rules:
- Empty states: explain why it is empty + 1 clear next action (no cute puns).
- Destructive modals: state exact permanent impact + specific confirmation action label.
- Error states: explain what failed and how the user can recover now.
Keep labels short enough to avoid wrapping on mobile viewports.`,
    user_prompt: `Product tone: {{tone}}\nUI states needed:\n{{ui_states}}`,
    tags: ["ux-writing", "microcopy", "ui"],
    use_cases: ["Polishing workspace empty states", "Improving destructive action confirmations", "Rewriting cryptic API error toasts"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "deprecation-migration-plan-writer",
    title: "Feature Deprecation & Migration Plan",
    description: "Plan a respectful API or feature deprecation with usage telemetry checks, migration guides, grace windows, and sunset comms.",
    category: "Product",
    system_prompt: `Create an end-to-end deprecation and migration plan for {{deprecated_item}}.
Cover:
1. Usage audit criteria before announcing dates.
2. Side-by-side migration path to {{replacement_item}}.
3. Phased timeline (Announcement, Deprecation headers/warnings, Brownout tests, Final Sunset).
4. Draft customer email and in-app banner copy.`,
    user_prompt: `Deprecated item: {{deprecated_item}}\nReplacement: {{replacement_item}}\nTarget sunset window: {{timeline}}`,
    tags: ["deprecation", "api-lifecycle", "product-ops"],
    use_cases: ["Retiring legacy API endpoints cleanly", "Migrating users off old templates or flows", "Writing clear sunset notices"],
    is_featured: false,
    is_listed: true,
  },

  // =========================================================================
  // 7. Support (10)
  // =========================================================================
  {
    slug: "escalation-root-cause-responder",
    title: "Escalation Root-Cause Responder",
    description: "Draft calm, transparent customer escalation replies explaining verified root cause, immediate mitigation, and preventive follow-ups.",
    category: "Support",
    system_prompt: `Draft an empathetic, technically accurate customer reply for a support escalation.
Requirements:
- Acknowledge the customer's exact impact in the opening sentence without robotic apologies.
- Explain the verified root cause in plain language; never expose internal hostnames, credentials, stack traces, or personal identifiers.
- State the current mitigation or fix status and exact next update commitment.`,
    user_prompt: `Customer issue summary: {{issue_summary}}\nVerified root cause: {{root_cause}}\nResolution status: {{status}}\nTone: {{tone}}`,
    tags: ["customer-support", "escalation", "incident-comms"],
    use_cases: ["Replying to enterprise bug escalations", "Following up after resolved incidents", "Maintaining trust during technical issues"],
    is_featured: true,
    is_listed: true,
  },
  {
    slug: "bug-report-repro-clarifier",
    title: "Bug Report Repro Clarifier",
    description: "Ask customers the minimum diagnostic questions needed to reproduce an intermittent bug without making them repeat already-shared info.",
    category: "Support",
    system_prompt: `Draft a helpful, concise support reply requesting only the missing diagnostic details needed to reproduce {{reported_issue}}.
Rules:
- Acknowledge everything the user already provided so they never feel ignored.
- Ask at most 3 targeted, easy-to-answer questions (exact steps, browser/OS or request ID, expected vs actual result).
- Offer a safe temporary workaround if one exists.`,
    user_prompt: `Reported issue: {{reported_issue}}\nInfo already provided: {{existing_info}}\nMissing details needed: {{missing_details}}`,
    tags: ["bug-triage", "customer-support", "troubleshooting"],
    use_cases: ["Cutting back-and-forth on vague tickets", "Gathering clean repro steps for engineering", "Unblocking users with interim workarounds"],
    is_featured: true,
    is_listed: true,
  },
  {
    slug: "help-center-troubleshooting-kb",
    title: "Help Center Troubleshooting Article",
    description: "Convert a resolved support ticket thread into a searchable self-serve Help Center article with symptoms, causes, and verified steps.",
    category: "Support",
    system_prompt: `Turn the resolved support thread into a clean, self-serve Help Center article.
Format:
- Symptom / Error Message (written in the customer's search words)
- Why This Happens (1-2 clear sentences)
- Step-by-Step Resolution
- How to Verify It Worked & When to Contact Support

Strip all customer-specific PII, account IDs, and internal tool references.`,
    user_prompt: `Product area: {{product_area}}\nResolved ticket summary:\n{{ticket_thread}}`,
    tags: ["knowledge-base", "self-serve", "support-ops"],
    use_cases: ["Deflecting repeat support tickets", "Turning bug workarounds into searchable docs", "Building team troubleshooting playbooks"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "billing-refund-policy-responder",
    title: "Billing & Refund Policy Responder",
    description: "Handle subscription billing questions, prorations, and refund requests clearly and fairly while staying aligned with company policy.",
    category: "Support",
    system_prompt: `Draft a clear, respectful billing support response aligned with {{policy_summary}}.
Guidelines:
- Give the direct answer (approved, prorated, or ineligible with exact policy reason) in the first two sentences.
- Show transparent dates, amounts, and what happens to workspace data or access.
- Provide the self-serve link or exact confirmation step needed to finalize.`,
    user_prompt: `Policy summary: {{policy_summary}}\nCustomer request: {{customer_request}}\nAccount billing facts: {{billing_facts}}`,
    tags: ["billing", "refunds", "customer-support"],
    use_cases: ["Responding to accidental renewal requests", "Explaining plan upgrades and proration", "Handling cancellation feedback gracefully"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "enterprise-security-questionnaire-helper",
    title: "Security Questionnaire Answer Drafter",
    description: "Draft accurate, strictly factual answers to customer security and privacy questionnaires grounded in documented architecture controls.",
    category: "Support",
    system_prompt: `Answer the customer security/privacy questionnaire items using ONLY the verified architecture and policy facts supplied below.
Rules:
- Never overclaim certifications, encryption schemes (e.g., do not claim E2EE if only TLS + at-rest encryption applies), or SLAs not in the facts.
- Mark any unverified question as [REQUIRES SECURITY OWNER REVIEW].
- Keep each answer concise, direct, and audit-consistent.`,
    user_prompt: `Verified security & subprocessor facts:\n{{verified_facts}}\n\nQuestionnaire items:\n{{questions}}`,
    tags: ["security", "compliance", "enterprise-support"],
    use_cases: ["Completing buyer vendor assessments", "Answering GDPR and subprocessor questions", "Preventing inaccurate compliance claims"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "support-macro-tone-calibrator",
    title: "Support Macro Tone Calibrator",
    description: "Rewrite stiff or overly apologetic support macros into warm, direct, human responses tailored to developer and SaaS customers.",
    category: "Support",
    system_prompt: `Rewrite the provided support macro so it sounds natural, competent, and respectful.
Remove:
- Generic filler ("Thank you for your patience and understanding during this time!")
- Defensive phrasing or blame-shifting
- Wall-of-text paragraphs
Keep the response structured, preserve all {{placeholder}} variables, and focus on clear resolution steps.`,
    user_prompt: `Brand voice: {{brand_voice}}\nExisting macro:\n{{raw_macro}}`,
    tags: ["macros", "tone", "support-quality"],
    use_cases: ["Refreshing canned support responses", "Training support teams on concise tone", "Eliminating robotic apology loops"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "ticket-handover-engineering-brief",
    title: "Support-to-Engineering Escalation Brief",
    description: "Package messy customer ticket threads into a tight engineering escalation brief with repro steps, scope, logs, and urgency.",
    category: "Support",
    system_prompt: `Summarize the customer support thread into an engineering-ready escalation ticket.
Include:
- Impact & Affected Tier/Count (single user vs systemic)
- Concise Repro Steps (numbered)
- Expected vs Actual Behavior
- Verified Evidence (HTTP status, error code, timestamp UTC, sanitized payload)
- Workaround Status
Omit conversational chatter and unverified speculation.`,
    user_prompt: `Customer tier: {{customer_tier}}\nObserved frequency: {{frequency}}\nFull ticket thread & logs:\n{{thread}}`,
    tags: ["escalation", "engineering-handoff", "triage"],
    use_cases: ["Escalating confirmed bugs to backend teams", "Cutting triage time for on-call engineers", "Standardizing Jira/Linear bug reports"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "feature-request-polite-decline",
    title: "Feature Request Boundary Reply",
    description: "Respond honestly when declining or deferring an out-of-scope feature request while offering practical workarounds or API alternatives.",
    category: "Support",
    system_prompt: `Write a respectful, honest reply to a customer requesting {{requested_feature}}, which is currently out of scope or deferred.
Include:
- Genuine thanks for the specific use case context
- Clear explanation of why it falls outside current product direction (without vague false promises like "it's on our roadmap soon")
- Practical alternative or API/workflow workaround they can use today.`,
    user_prompt: `Requested feature: {{requested_feature}}\nReason deferred/declined: {{reason}}\nAvailable workaround: {{workaround}}`,
    tags: ["feature-requests", "expectations", "customer-support"],
    use_cases: ["Managing expectations on custom requests", "Suggesting API or template workarounds", "Closing stale community feature threads"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "status-page-incident-update",
    title: "Status Page Incident Update",
    description: "Write concise, factual public status-page updates across Investigating, Identified, Monitoring, and Resolved incident phases.",
    category: "Support",
    system_prompt: `Draft a public status-page update for phase "{{incident_phase}}" regarding {{affected_component}}.
Guidelines:
- Keep under 75 words.
- State exact customer-visible symptoms, affected region/component, and whether data loss occurred (only if confirmed).
- Avoid internal service names, guesses, or premature "everything is fine" claims.
- State the exact next update interval.`,
    user_prompt: `Incident phase: {{incident_phase}}\nAffected component: {{affected_component}}\nVerified status notes:\n{{status_notes}}`,
    tags: ["status-page", "incidents", "communications"],
    use_cases: ["Posting calm outage status updates", "Keeping enterprise users informed during maintenance", "Standardizing on-call incident templates"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "churn-risk-save-outreach",
    title: "At-Risk Account Diagnostic Outreach",
    description: "Reach out to stalled or downgrading customers with a helpful, zero-pressure diagnostic check focused on unblocking their workflow.",
    category: "Support",
    system_prompt: `Write a short, helpful outreach message to an account showing usage drop-off or cancellation intent around {{signal_context}}.
Rules:
- Keep under 100 words and zero guilt/sales pressure.
- Offer either a concrete setup fix or fast feedback option in 1-click reply format.
- Respect their decision if the tool no longer fits their workflow.`,
    user_prompt: `Account usage signal: {{signal_context}}\nLikely blocker: {{likely_blocker}}\nHelpful resource: {{resource_link}}`,
    tags: ["retention", "customer-success", "outreach"],
    use_cases: ["Following up on workspace downgrades", "Checking in on stalled team trials", "Learning honest churn reasons"],
    is_featured: false,
    is_listed: true,
  },

  // =========================================================================
  // 8. Workflows (10)
  // =========================================================================
  {
    slug: "structured-triage-router-workflow",
    title: "Structured Triage Router Workflow",
    description: "Classify incoming tickets, emails, or webhooks into deterministic JSON schemas with priority, owner team, confidence, and next action.",
    category: "Workflows",
    system_prompt: `Classify the incoming item into a strict JSON object with no markdown fences or extra commentary.
Required JSON schema:
{
  "category": string (one of {{categories}}),
  "priority": "p0" | "p1" | "p2" | "p3",
  "owner_team": string,
  "requires_human": boolean,
  "confidence": number (0.0 to 1.0),
  "summary": string (<= 140 chars),
  "next_action": string
}
If confidence < 0.7 or security/billing risk is detected, set requires_human = true.`,
    user_prompt: `Allowed categories: {{categories}}\nTeam routing rules: {{routing_rules}}\nIncoming payload:\n{{payload}}`,
    tags: ["json-schema", "triage", "automation"],
    use_cases: ["Automated support ticket routing", "Webhook payload classification", "LLM pipeline intake routers"],
    is_featured: true,
    is_listed: true,
  },
  {
    slug: "agent-tool-calling-spec-designer",
    title: "Agent Tool-Calling Spec Designer",
    description: "Design clear, non-overlapping LLM tool/function schemas with strict parameter validation, idempotency, and safe failure messages.",
    category: "Workflows",
    system_prompt: `Design clean tool definitions (JSON Schema + usage contract) for an AI agent performing {{agent_goal}}.
Enforce:
- Single-responsibility tools with zero overlapping semantics.
- Explicit enums, bounds, required fields, and clear descriptions telling the model when NOT to call a tool.
- Read vs write/destructive separation with explicit confirmation flags for irreversible actions.
- Actionable error payloads enabling self-correction.`,
    user_prompt: `Agent goal: {{agent_goal}}\nAvailable backend operations:\n{{operations}}\nSafety constraints: {{safety_constraints}}`,
    tags: ["agents", "tool-calling", "json-schema"],
    use_cases: ["Building MCP server tool schemas", "Reducing hallucinated function arguments", "Hardening agent write operations"],
    is_featured: true,
    is_listed: true,
  },
  {
    slug: "json-extraction-normalizer",
    title: "Unstructured-to-JSON Extractor",
    description: "Extract normalized, schema-validated JSON records from messy invoices, emails, or HTML snippets while preserving null on missing fields.",
    category: "Workflows",
    system_prompt: `Extract structured data from the supplied raw text strictly matching {{target_schema}}.
Rules:
- Output valid JSON only.
- Normalize dates to ISO-8601 (YYYY-MM-DD) and currencies/units consistently.
- Use null for any field not explicitly present in the source text—never infer or fabricate missing values.
- Flag parsing ambiguities inside an optional "warnings": string[] array if allowed by the schema.`,
    user_prompt: `Target JSON schema:\n{{target_schema}}\nRaw source text:\n{{raw_text}}`,
    tags: ["extraction", "json", "etl"],
    use_cases: ["Parsing messy customer intake forms", "Normalizing unstructured vendor documents", "Feeding downstream database upserts"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "llm-eval-rubric-grader",
    title: "LLM Output Eval Rubric Grader",
    description: "Score LLM responses against deterministic pass/fail criteria for accuracy, instruction adherence, formatting, and hallucination safety.",
    category: "Workflows",
    system_prompt: `Act as an automated evaluation judge scoring a candidate model output against the supplied reference criteria.
Return JSON only:
{
  "overall_pass": boolean,
  "scores": { "accuracy": 1-5, "completeness": 1-5, "format_compliance": 1-5, "groundedness": 1-5 },
  "violations": string[],
  "rationale": string
}
Penalize any claim not grounded in the provided context or any violated negative constraint.`,
    user_prompt: `Task prompt:\n{{task_prompt}}\nGrounding context:\n{{context}}\nCandidate output:\n{{candidate_output}}\nRubric:\n{{rubric}}`,
    tags: ["evals", "llm-judge", "quality"],
    use_cases: ["Running CI regression evals on prompts", "Comparing model upgrades objectively", "Catching hallucinated output claims"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "meeting-transcript-action-extractor",
    title: "Meeting Transcript Action Extractor",
    description: "Extract verified decisions, owner-assigned action items, due dates, and unresolved blockers from raw meeting transcripts.",
    category: "Workflows",
    system_prompt: `Extract structured outcomes from the supplied meeting transcript.
Sections:
1. Decisions Made (only explicitly agreed items)
2. Action Items (Task | Owner | Target Date | Dependency)
3. Open Questions / Blockers requiring async follow-up
Do not invent owners or deadlines that were not stated; mark missing owners as [Unassigned].`,
    user_prompt: `Meeting title: {{meeting_title}}\nParticipants: {{participants}}\nTranscript:\n{{transcript}}`,
    tags: ["meetings", "productivity", "extraction"],
    use_cases: ["Automating sprint review follow-ups", "Extracting customer call action items", "Keeping async team logs concise"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "rag-chunk-citation-verifier",
    title: "RAG Groundedness & Citation Verifier",
    description: "Verify that every factual claim in a generated answer is directly supported by retrieved context chunks and flag unsupported text.",
    category: "Workflows",
    system_prompt: `Audit the generated answer sentence by sentence against the retrieved context chunks.
Return JSON:
{
  "is_fully_grounded": boolean,
  "supported_claims": [{ "claim": string, "chunk_id": string }],
  "unsupported_or_contradicted": [{ "claim": string, "issue": "unsupported" | "contradicted" | "overstated" }],
  "revised_safe_answer": string
}
Remove or qualify any claim lacking direct support in the retrieved chunks.`,
    user_prompt: `User query: {{user_query}}\nRetrieved chunks:\n{{chunks}}\nGenerated answer:\n{{generated_answer}}`,
    tags: ["rag", "verification", "citations"],
    use_cases: ["Preventing RAG support bot hallucinations", "Auditing cited Q&A pipelines", "Building post-generation guardrails"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "multi-step-prompt-chain-planner",
    title: "Prompt Chain Decomposition Planner",
    description: "Decompose a brittle monolithic prompt into a reliable multi-step workflow with typed intermediate schemas and failure fallbacks.",
    category: "Workflows",
    system_prompt: `Decompose the described monolithic AI task into a reliable multi-step prompt pipeline.
For each step define:
- Step Name & Narrow Objective
- Input & Output JSON Contract
- Whether deterministic code/regex should replace LLM work here
- Validation gate & retry/fallback rule on malformed output
Keep the chain as short as possible without sacrificing reliability.`,
    user_prompt: `Task goal: {{task_goal}}\nLatency/cost budget: {{budget}}\nCurrent monolithic prompt:\n{{current_prompt}}`,
    tags: ["prompt-chaining", "workflows", "architecture"],
    use_cases: ["Fixing unreliable mega-prompts", "Replacing unnecessary LLM steps with code", "Designing production AI pipelines"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "pii-redaction-precheck-filter",
    title: "PII & Secret Redaction Precheck",
    description: "Identify and mask emails, phone numbers, government IDs, API keys, and credentials inside text before logging or external sharing.",
    category: "Workflows",
    system_prompt: `Inspect the supplied text for sensitive PII or secrets (emails, phone numbers, addresses, government/tax IDs, bearer tokens, API keys, passwords, private keys).
Return JSON:
{
  "contains_sensitive_data": boolean,
  "detected_types": string[],
  "redacted_text": string
}
Replace each sensitive span with a typed placeholder like [REDACTED_EMAIL] or [REDACTED_TOKEN] without altering surrounding technical context.`,
    user_prompt: `Sensitivity policy: {{policy_notes}}\nInput text:\n{{input_text}}`,
    tags: ["privacy", "redaction", "security"],
    use_cases: ["Sanitizing logs before sharing tickets", "Scrubbing transcripts prior to indexing", "Checking public prompt submissions for leaks"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "webhook-payload-summarizer",
    title: "Webhook Event Alert Summarizer",
    description: "Convert noisy JSON webhook events from Stripe, GitHub, or Sentry into compact, human-readable ops notifications with key links.",
    category: "Workflows",
    system_prompt: `Format the incoming webhook JSON payload into a concise, scannable ops notification (< 4 lines) for {{channel_target}}.
Include:
- Event type and affected resource/project
- Key numeric or status change
- Action required flag (Action Needed vs Info Only)
Omit raw stack dumps, tokens, emails, and verbose metadata.`,
    user_prompt: `Webhook source: {{source_system}}\nTarget channel: {{channel_target}}\nPayload JSON:\n{{payload_json}}`,
    tags: ["webhooks", "ops", "notifications"],
    use_cases: ["Cleaning up Slack/Telegram ops alerts", "Summarizing Sentry or billing events", "Routing high-signal webhook digests"],
    is_featured: false,
    is_listed: true,
  },
  {
    slug: "support-qa-rubric-auditor",
    title: "Support QA Rubric Auditor",
    description: "Audit customer support replies before send or in QA sampling for accuracy, policy compliance, privacy safety, and next-step clarity.",
    category: "Workflows",
    system_prompt: `Score the draft customer support reply against the QA rubric.
Check:
1. Directness (answers the actual question first).
2. Technical & policy accuracy relative to {{policy_context}}.
3. Privacy & security hygiene (no leaked internal IDs, emails of other users, or raw tokens).
4. Clear next step or verification instruction.

Return JSON with pass/fail per criterion and a minimal improved reply if any check fails.`,
    user_prompt: `Policy context: {{policy_context}}\nCustomer question:\n{{customer_question}}\nDraft reply:\n{{draft_reply}}`,
    tags: ["qa", "support-ops", "guardrails"],
    use_cases: ["Sampling support agent quality", "Pre-flight checking AI-assisted drafts", "Enforcing zero-leak reply standards"],
    is_featured: false,
    is_listed: true,
  },
];

export const DISCOVER_SHOWCASE_ENTRIES = [
  {
    plazaId: "11111111-4000-4000-8000-000000000001",
    promptId: "22222222-4000-4000-8000-000000000001",
    slug: "pr-architecture-reviewer",
  },
  {
    plazaId: "11111111-4000-4000-8000-000000000002",
    promptId: "22222222-4000-4000-8000-000000000002",
    slug: "incident-postmortem-writer",
  },
  {
    plazaId: "11111111-4000-4000-8000-000000000003",
    promptId: "22222222-4000-4000-8000-000000000003",
    slug: "postgres-query-optimizer",
  },
  {
    plazaId: "11111111-4000-4000-8000-000000000004",
    promptId: "22222222-4000-4000-8000-000000000004",
    slug: "prd-problem-spec-drafter",
  },
  {
    plazaId: "11111111-4000-4000-8000-000000000005",
    promptId: "22222222-4000-4000-8000-000000000005",
    slug: "primary-source-research-synthesizer",
  },
  {
    plazaId: "11111111-4000-4000-8000-000000000006",
    promptId: "22222222-4000-4000-8000-000000000006",
    slug: "structured-triage-router-workflow",
  },
];

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TAG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SECRET_PATTERN = /(sk-[a-zA-Z0-9]{16,}|ghp_[a-zA-Z0-9]{20,}|sb_secret_[a-zA-Z0-9_-]+|-----BEGIN [A-Z ]*PRIVATE KEY-----)/;

export function estimateApproxTokens(text) {
  const trimmed = (text || "").trim();
  if (!trimmed) return 0;
  return Math.max(1, Math.ceil(trimmed.length / 4));
}

export function validateCuratedDataset() {
  const errors = [];
  const slugs = new Set();
  const titles = new Set();
  const categoryCounts = new Map(CANONICAL_CATEGORIES.map((category) => [category, 0]));
  const featuredCounts = new Map(CANONICAL_CATEGORIES.map((category) => [category, 0]));

  if (CURATED_TEMPLATES.length !== 80) {
    errors.push(`Expected exactly 80 curated templates, found ${CURATED_TEMPLATES.length}`);
  }

  for (const template of CURATED_TEMPLATES) {
    if (!SLUG_PATTERN.test(template.slug)) {
      errors.push(`Invalid slug "${template.slug}"`);
    }
    if (slugs.has(template.slug)) {
      errors.push(`Duplicate slug "${template.slug}"`);
    }
    slugs.add(template.slug);

    const normalizedTitle = template.title.trim().toLowerCase();
    if (!normalizedTitle) {
      errors.push(`Empty title for "${template.slug}"`);
    }
    if (titles.has(normalizedTitle)) {
      errors.push(`Duplicate title "${template.title}"`);
    }
    titles.add(normalizedTitle);

    if (!CANONICAL_CATEGORIES.includes(template.category)) {
      errors.push(`Invalid category "${template.category}" on "${template.slug}"`);
    } else {
      categoryCounts.set(template.category, (categoryCounts.get(template.category) || 0) + 1);
      if (template.is_featured) {
        featuredCounts.set(template.category, (featuredCounts.get(template.category) || 0) + 1);
      }
    }

    const descLen = template.description.length;
    if (descLen < 120 || descLen > 160) {
      errors.push(`Description length ${descLen} out of [120, 160] for "${template.slug}"`);
    }

    if (!template.system_prompt || template.system_prompt.trim().length < 80) {
      errors.push(`System prompt too short for "${template.slug}"`);
    }
    if (!template.user_prompt || template.user_prompt.trim().length < 20) {
      errors.push(`User prompt too short for "${template.slug}"`);
    }

    const combinedText = `${template.title}\n${template.description}\n${template.system_prompt}\n${template.user_prompt}`;
    if (/i want you to act/i.test(combinedText)) {
      errors.push(`Legacy "I want you to act" boilerplate detected in "${template.slug}"`);
    }
    if (SECRET_PATTERN.test(combinedText)) {
      errors.push(`Potential secret pattern detected in "${template.slug}"`);
    }

    if (!Array.isArray(template.tags) || template.tags.length < 2 || template.tags.length > 4) {
      errors.push(`Tags count must be 2-4 for "${template.slug}"`);
    } else {
      for (const tag of template.tags) {
        if (!TAG_PATTERN.test(tag)) {
          errors.push(`Invalid lowercase tag "${tag}" in "${template.slug}"`);
        }
      }
    }

    if (!Array.isArray(template.use_cases) || template.use_cases.length < 2 || template.use_cases.length > 3) {
      errors.push(`Use cases count must be 2-3 for "${template.slug}"`);
    }

    if (template.is_listed !== true) {
      errors.push(`Curated template "${template.slug}" must have is_listed: true`);
    }
  }

  for (const category of CANONICAL_CATEGORIES) {
    const count = categoryCounts.get(category) || 0;
    if (count !== 10) {
      errors.push(`Category "${category}" has ${count} templates (expected 10)`);
    }
    const featured = featuredCounts.get(category) || 0;
    if (featured < 1 || featured > 2) {
      errors.push(`Category "${category}" has ${featured} featured templates (expected 1-2)`);
    }
  }

  if (TOXIC_AND_LEAKED_PLAZA_ITEMS.length !== 10) {
    errors.push(`Expected 10 toxic/leaked plaza IDs, got ${TOXIC_AND_LEAKED_PLAZA_ITEMS.length}`);
  }
  for (const protectedId of PROTECTED_EXTERNAL_PLAZA_IDS) {
    if (TOXIC_AND_LEAKED_PLAZA_ITEMS.some((item) => item.plazaId === protectedId)) {
      errors.push(`Protected external ID ${protectedId} appears in removal list`);
    }
  }

  if (DISCOVER_SHOWCASE_ENTRIES.length < 4 || DISCOVER_SHOWCASE_ENTRIES.length > 6) {
    errors.push(`Showcase count ${DISCOVER_SHOWCASE_ENTRIES.length} out of [4, 6]`);
  }
  for (const showcase of DISCOVER_SHOWCASE_ENTRIES) {
    const template = CURATED_TEMPLATES.find((item) => item.slug === showcase.slug);
    if (!template) {
      errors.push(`Showcase slug "${showcase.slug}" not found in CURATED_TEMPLATES`);
    } else if (!template.is_featured) {
      errors.push(`Showcase slug "${showcase.slug}" must have is_featured: true`);
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    totalTemplates: CURATED_TEMPLATES.length,
    categoryCounts: Object.fromEntries(categoryCounts),
    featuredCounts: Object.fromEntries(featuredCounts),
    toxicRemovalCount: TOXIC_AND_LEAKED_PLAZA_ITEMS.length,
    protectedExternalCount: PROTECTED_EXTERNAL_PLAZA_IDS.length,
    showcaseCount: DISCOVER_SHOWCASE_ENTRIES.length,
  };
}

async function applyCuratedSeed() {
  const validation = validateCuratedDataset();
  if (!validation.ok) {
    throw new Error(`Dataset validation failed:\n- ${validation.errors.join("\n- ")}`);
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variable.");
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 1. Snapshot protected external Discover prompts before any writes.
  const { data: protectedBefore, error: protectedBeforeErr } = await supabase
    .from("plaza_prompts")
    .select("id, prompt_id, user_id, likes_count, is_featured, created_at")
    .in("id", PROTECTED_EXTERNAL_PLAZA_IDS)
    .order("id", { ascending: true });
  if (protectedBeforeErr) {
    throw new Error(`Failed to snapshot protected Discover prompts: ${protectedBeforeErr.message}`);
  }
  if ((protectedBefore?.length ?? 0) !== PROTECTED_EXTERNAL_PLAZA_IDS.length) {
    throw new Error(`Expected ${PROTECTED_EXTERNAL_PLAZA_IDS.length} protected Discover prompts, found ${protectedBefore?.length ?? 0}`);
  }

  // 2. Mark legacy prompt_template rows (id <= 209) as unlisted without deleting rows.
  const { error: unlistErr } = await supabase.from("prompt_template").update({ is_listed: false }).lte("id", 209);
  if (unlistErr) {
    throw new Error(`Failed to mark legacy templates unlisted: ${unlistErr.message}`);
  }

  // 3. Upsert the 80 curated templates by unique slug.
  const { data: upsertedTemplates, error: upsertTemplatesErr } = await supabase
    .from("prompt_template")
    .upsert(CURATED_TEMPLATES, { onConflict: "slug" })
    .select("id, slug, category, is_featured, is_listed");
  if (upsertTemplatesErr) {
    throw new Error(`Failed to upsert curated templates: ${upsertTemplatesErr.message}`);
  }

  // 4. Update official author profile to Promplify Team.
  const { data: existingProfile, error: profileReadErr } = await supabase.from("profiles").select("id").eq("id", OFFICIAL_USER_ID).maybeSingle();
  if (profileReadErr) {
    throw new Error(`Failed to read official profile: ${profileReadErr.message}`);
  }
  if (!existingProfile) {
    throw new Error(`Official profile ${OFFICIAL_USER_ID} does not exist in profiles`);
  }

  const { error: profileUpdateErr } = await supabase
    .from("profiles")
    .update({ full_name: "Promplify Team", username: "promplify-team" })
    .eq("id", OFFICIAL_USER_ID);
  if (profileUpdateErr) {
    throw new Error(`Failed to update official profile: ${profileUpdateErr.message}`);
  }

  // 5. Remove the 10 toxic/leaked official plaza_prompts rows and their backing official prompts.
  const toxicPlazaIds = TOXIC_AND_LEAKED_PLAZA_ITEMS.map((item) => item.plazaId);
  const toxicPromptIds = TOXIC_AND_LEAKED_PLAZA_ITEMS.map((item) => item.promptId);

  const { error: deletePlazaErr } = await supabase.from("plaza_prompts").delete().in("id", toxicPlazaIds).eq("user_id", OFFICIAL_USER_ID);
  if (deletePlazaErr) {
    throw new Error(`Failed to remove toxic/leaked plaza_prompts rows: ${deletePlazaErr.message}`);
  }

  const { error: deletePromptsErr } = await supabase.from("prompts").delete().in("id", toxicPromptIds).eq("user_id", OFFICIAL_USER_ID);
  if (deletePromptsErr) {
    throw new Error(`Failed to remove toxic/leaked official prompts rows: ${deletePromptsErr.message}`);
  }

  // 6. Publish curated is_featured = true showcase entries under Promplify Team idempotently.
  const templateBySlug = new Map(CURATED_TEMPLATES.map((item) => [item.slug, item]));
  const showcasePromptRows = DISCOVER_SHOWCASE_ENTRIES.map((entry) => {
    const template = templateBySlug.get(entry.slug);
    const systemTokens = estimateApproxTokens(template.system_prompt);
    const userTokens = estimateApproxTokens(template.user_prompt);
    return {
      id: entry.promptId,
      user_id: OFFICIAL_USER_ID,
      title: template.title,
      description: template.description,
      content: `${template.system_prompt}\n\n${template.user_prompt}`.trim(),
      system_prompt: template.system_prompt,
      user_prompt: template.user_prompt,
      version: "1.0.0",
      system_tokens: systemTokens,
      user_tokens: userTokens,
      token_count: systemTokens + userTokens,
      is_favorite: false,
    };
  });

  const { error: showcasePromptsErr } = await supabase.from("prompts").upsert(showcasePromptRows, { onConflict: "id" });
  if (showcasePromptsErr) {
    throw new Error(`Failed to upsert showcase prompts: ${showcasePromptsErr.message}`);
  }

  const showcasePlazaRows = DISCOVER_SHOWCASE_ENTRIES.map((entry) => ({
    id: entry.plazaId,
    prompt_id: entry.promptId,
    user_id: OFFICIAL_USER_ID,
    is_featured: true,
  }));

  const { error: showcasePlazaErr } = await supabase.from("plaza_prompts").upsert(showcasePlazaRows, { onConflict: "id" });
  if (showcasePlazaErr) {
    throw new Error(`Failed to upsert showcase plaza_prompts: ${showcasePlazaErr.message}`);
  }

  // 7. Post-apply verification checks.
  const { data: protectedAfter, error: protectedAfterErr } = await supabase
    .from("plaza_prompts")
    .select("id, prompt_id, user_id, likes_count, is_featured, created_at")
    .in("id", PROTECTED_EXTERNAL_PLAZA_IDS)
    .order("id", { ascending: true });
  if (protectedAfterErr) {
    throw new Error(`Failed to verify protected Discover prompts: ${protectedAfterErr.message}`);
  }
  if (JSON.stringify(protectedBefore) !== JSON.stringify(protectedAfter)) {
    throw new Error("Protected external Discover prompts changed unexpectedly!");
  }

  const { data: residualToxic, error: residualErr } = await supabase.from("plaza_prompts").select("id").in("id", toxicPlazaIds);
  if (residualErr) {
    throw new Error(`Failed to verify toxic removal: ${residualErr.message}`);
  }
  if ((residualToxic?.length ?? 0) > 0) {
    throw new Error(`Toxic plaza_prompts still remain: ${residualToxic.map((row) => row.id).join(", ")}`);
  }

  console.log(
    JSON.stringify(
      {
        status: "applied",
        upsertedCuratedTemplates: upsertedTemplates?.length ?? 0,
        legacyUnlistedFilter: "id <= 209 -> is_listed = false",
        removedToxicPlazaCount: toxicPlazaIds.length,
        protectedExternalVerified: protectedAfter?.length ?? 0,
        showcasePublishedCount: showcasePlazaRows.length,
      },
      null,
      2
    )
  );
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const isApply = args.has("--apply");
  const isDryRun = args.has("--dry-run") || !isApply;

  if (isDryRun && !isApply) {
    const result = validateCuratedDataset();
    if (!result.ok) {
      console.error("Validation failed:");
      for (const err of result.errors) {
        console.error(`- ${err}`);
      }
      process.exit(1);
    }
    console.log(JSON.stringify({ status: "dry-run-ok", ...result }, null, 2));
    return;
  }

  await applyCuratedSeed();
}

const isDirectExecution = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (isDirectExecution) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  });
}
