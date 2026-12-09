# Promplify Baseline Audit (2026-12)

- **Audit Date**: `2026-12-09`
- **Scope**: Non-PII baseline across Google Analytics 4 (`G-YC641PMZ52`), Google Search Console (`sc-domain:promplify.com`), Microsoft Clarity (`yvrsncavs0`), Supabase production database (`jnwfnaexsmxqtbotkcon`), and Cloudflare Pages (`promplify-web-portal`) runtime configuration.
- **Privacy Note**: Aggregate counts, non-PII identifiers, and configuration key names only. No user email addresses, credentials, API tokens, or raw IP addresses appear in this document.

---

## 1. Google Analytics 4 (`properties/472632890`, `G-YC641PMZ52`)

### 1.1 Headline Metrics (28d vs 90d)

| Metric               | Last 28 Days (`28daysAgo` .. `today`) | Last 90 Days (`90daysAgo` .. `today`) |
| -------------------- | ------------------------------------: | ------------------------------------: |
| Active Users         |                                   213 |                                   490 |
| New Users            |                                   205 |                                   470 |
| Sessions             |                                   339 |                                   739 |
| Engaged Sessions     |                                   132 |                                   295 |
| Engagement Rate      |                                38.94% |                                39.92% |
| Bounce Rate          |                                61.06% |                                60.08% |
| Screen Page Views    |                                   325 |                                   996 |
| Avg Session Duration |                                257.6s |                                176.7s |

### 1.2 Channel & Device Breakdown

| Channel (`sessionDefaultChannelGroup`) | 28d Sessions | 28d Active Users | 90d Sessions | 90d Active Users |
| -------------------------------------- | -----------: | ---------------: | -----------: | ---------------: |
| Direct                                 |          203 |              196 |          392 |              349 |
| Unassigned                             |          120 |                5 |          190 |               17 |
| Organic Search                         |           13 |               13 |          117 |              113 |
| Referral                               |            3 |                2 |           29 |               20 |
| Organic Video                          |            0 |                0 |           11 |                0 |
| AI Assistant                           |            0 |                0 |            1 |                1 |

- **Device Category (28d)**: `desktop` `309` sessions / `183` users / `282` views; `mobile` `33` sessions / `33` users / `43` views.
- **Device Category (90d)**: `desktop` `636` sessions / `388` users / `803` views; `mobile` `105` sessions / `104` users / `192` views; `tablet` `1` session / `1` user / `1` view.

### 1.3 Top Pages, Landing Pages & Events

- **Top Page Paths (28d)**: `/` (`208` views, `157` users), `/dashboard` (`47` views, `13` users, `132` sessions), `/templates/` (`14`), `/api-docs/` (`12`), `/discover/` (`11`), `/auth` (`10`), `/auth/callback/` (`7`), `/privacy/` (`7`), `/terms/` (`5`), `/auth/` (`2`), `/settings/` (`2`).
- **Top Page Paths (90d)**: `/` (`544` views, `385` users), `/dashboard` (`159` views, `58` users), `/auth` (`94`), `/templates/` (`55`), `/api-docs/` (`34`), `/auth/callback/` (`34`), `/discover/` (`31`), `/auth/` (`13`), `/privacy/` (`12`), `/reset-password` (`6`), `/terms/` (`6`), `/settings/` (`3`), plus single-view detail hits on two `/discover/prompt/:id` UUIDs and `/template/167`, `/template/193`.
- **Top Landing Pages (90d)**: `/` (`475` sessions, `43.8%` engagement), `(not set)` (`126`), `/dashboard` (`29`, `58.6%` engagement), `/templates` (`29`, `10.3%` engagement), `/api-docs` (`24`, `8.3%` engagement), `/auth` (`18`, `38.9%` engagement), `/discover` (`18`, `0.0%` engagement).
- **Key Events (90d)**: `page_view` (`996`), `session_start` (`724`), `first_visit` (`470`), `scroll` (`432`), `copy_prompt` (`321` across `2` users), `user_engagement` (`305`), `update_prompt` (`150` across `3` users), `auth_start` (`56` across `40` users), `optimize_prompt` (`47` across `8` users), `create_prompt` (`33` across `8` users), `template_search` (`14` across `4` users), `template_open` (`4`), `template_cta_click` (`3`), `sign_up` (`2`), `login` (`1`), `use_template` (`1`).
- **Signal Gaps**:
  1. `Unassigned` accounts for `120` sessions in 28d (`35.4%`) and `190` in 90d (`25.7%`), concentrated on returning `/dashboard` sessions due to interaction-deferred `gtag` loading in `index.html`.
  2. `Organic Search` dropped to `13` sessions (`3.8%`) in the last 28 days (`117` in 90d).
  3. `/templates` and `/discover` landing pages exhibit `0%–10.3%` engagement rates.

---

## 2. Google Search Console (`sc-domain:promplify.com`)

Data queried via Webmasters API on `2026-12-09` (reporting lag through `2026-12-07`).

### 2.1 Sitemap & Live URL Inspection

- **Submitted Sitemap**: `https://promplify.com/sitemap.xml` (last submitted `2026-09-04`, last downloaded `2026-12-01`, `0` warnings / `0` errors).
- **Reported Sitemap Coverage**: `submitted = 6`, `indexed = 0` (stale static list predating `/about/`, `/changelog/`, `/templates/:category/`, `/template/:id`, and `/discover/prompt/:id`).

| URL                                                                          | Verdict   | Coverage State           | Last Crawl             |
| ---------------------------------------------------------------------------- | --------- | ------------------------ | ---------------------- |
| `https://promplify.com/`                                                     | `PASS`    | Submitted and indexed    | `2026-12-07T21:06:30Z` |
| `https://promplify.com/templates/`                                           | `PASS`    | Submitted and indexed    | `2026-12-08T00:14:09Z` |
| `https://promplify.com/discover/`                                            | `PASS`    | Submitted and indexed    | `2026-12-08T20:06:56Z` |
| `https://promplify.com/api-docs/`                                            | `PASS`    | Submitted and indexed    | `2026-12-05T11:33:59Z` |
| `https://promplify.com/about/`                                               | `NEUTRAL` | URL is unknown to Google | `null`                 |
| `https://promplify.com/changelog/`                                           | `NEUTRAL` | URL is unknown to Google | `null`                 |
| `https://promplify.com/template/1`                                           | `NEUTRAL` | URL is unknown to Google | `null`                 |
| `https://promplify.com/template/209`                                         | `NEUTRAL` | URL is unknown to Google | `null`                 |
| `https://promplify.com/discover/prompt/183f078e-dd3a-4e82-ba33-040b779efa66` | `NEUTRAL` | URL is unknown to Google | `null`                 |

### 2.2 Search Performance (28d vs 90d)

| Metric       | Last 28 Days | Last 90 Days |
| ------------ | -----------: | -----------: |
| Clicks       |           11 |           93 |
| Impressions  |          365 |        1,593 |
| Avg CTR      |        3.01% |        5.84% |
| Avg Position |        22.86 |        15.89 |

- **Top Pages (28d)**: `/` (`11` clicks / `157` impressions, pos `10.47`), `/templates/` (`0` / `158`, pos `29.78`), `/api-docs/` (`0` / `89`, pos `18.57`), `/discover/` (`0` / `31`, pos `13.97`), `/privacy/` (`0` / `31`, pos `1.16`), `/terms/` (`0` / `19`, pos `1.47`).
- **Top Pages (90d)**: `/` (`91` clicks / `1,015` impressions, pos `7.09`), `/templates/` (`1` / `504`, pos `29.99`), `/api-docs/` (`1` / `201`, pos `12.85`), `/discover/` (`0` / `111`, pos `7.18`), `/privacy/` (`0` / `105`, pos `2.27`), `/terms/` (`0` / `36`, pos `2.28`).
- **Device Split (90d)**: Desktop `46` clicks / `1,025` impressions (`4.49%` CTR); Mobile `45` clicks / `557` impressions (`8.08%` CTR); Tablet `2` clicks / `11` impressions.
- **Query Opportunity Gap**:
  - Branded/near-brand queries (`promplify`, `prompt fly`, `promplifier`, `prompify`) drive virtually all clicks.
  - High-intent non-brand template queries (`ai prompt template`, `ai prompt templates`, `chatgpt mcp prompt template`, `chatgpt prompt templates`, `claude prompt template`) receive impressions at positions `16–73` with `0` clicks.
  - Legacy `awesome-chatgpt-prompts` novelty/jailbreak phrases (`"act as a chemical reaction vessel"`, `"japanese kanji quiz machine"`, DAN jailbreak text) generate low-quality impressions without clicks.
  - Dynamic `/template/:id` and `/discover/prompt/:id` pages are absent from `sitemap.xml` and currently return an unhydrated SPA shell without item-level `<title>`, `<meta>`, canonical URL, or JSON-LD.

---

## 3. Microsoft Clarity (`yvrsncavs0`)

- **Tracking Integration**: Clarity tag `yvrsncavs0` is active in `index.html` on production hosts (`promplify.com` / `www.promplify.com`).
- **Recorded Dashboard Baseline (Last 30 Days as of `2026-12-09`)**: `291` sessions and `149` unique users.
- **API Export Gap**: The local Clarity Data Export token registry does not include an API token for `yvrsncavs0`. Detailed UX telemetry (scroll depth, dead clicks, rage clicks, quick backs) cannot be pulled via API until a Clarity Data Export token for `yvrsncavs0` is generated in the Clarity project settings UI.

---

## 4. Supabase Database Baseline (`jnwfnaexsmxqtbotkcon`)

Snapshot taken read-only on `2026-12-09` with `18` migrations applied through `20261209120000_add_optimize_limit_and_delete_account`.

### 4.1 User Funnel & Table Counts

| Entity / Cohort                                    |       Count | Notes                                                                                |
| -------------------------------------------------- | ----------: | ------------------------------------------------------------------------------------ |
| `auth.users` total                                 |       1,622 | `0` soft-deleted; `0` `@example.invalid` synthetic rows                              |
| Confirmed users (`email_confirmed_at IS NOT NULL`) |       1,594 | `98.27%` of all registered accounts                                                  |
| Unconfirmed users (`email_confirmed_at IS NULL`)   |          28 | All `28` have `0` prompts                                                            |
| Confirmed users with `>= 1` prompt                 |         585 | `36.70%` prompt creation activation (Stage 5 Wave 1 cohort)                          |
| Confirmed users with `0` prompts                   |       1,009 | `63.30%` signup-only confirmed users (Stage 5 Wave 2 cohort)                         |
| `public.prompts`                                   |       2,888 | `2,870` with `system_prompt`, `652` with `user_prompt`, `48` favorites               |
| `public.prompt_versions`                           |       1,450 | Historical snapshots                                                                 |
| `public.prompt_shares`                             |          71 | `24` viewed (`views > 0`), `131` total views                                         |
| `public.api_tokens`                                |          17 | `0` with `last_used_at IS NOT NULL`                                                  |
| `public.categories` / `public.tags`                | 412 / 1,167 | User-created taxonomy rows                                                           |
| `public.prompt_template`                           |         209 | IDs `1..209`; `209/209` have `category = ''`; `499` views across `89` templates      |
| `public.plaza_prompts` / `public.plaza_likes`      |     15 / 12 | `12` official rows (`dda618d0-15e2-46b1-9d5a-b6f76589066e`) + `3` external originals |

### 4.2 Durable Product Events (`public.product_events`)

| `event_name`                  | `source`    | Count | First Occurred (UTC)   | Last Occurred (UTC)    |
| ----------------------------- | ----------- | ----: | ---------------------- | ---------------------- |
| `first_prompt_created`        | `backfill`  |   577 | `2025-01-13T06:22:15Z` | `2026-08-07T01:26:47Z` |
| `first_prompt_created`        | `dashboard` |     9 | `2026-08-19T11:47:41Z` | `2026-11-29T07:27:20Z` |
| `session_started`             | `web`       |   299 | `2026-08-07T08:39:28Z` | `2026-12-09T06:50:49Z` |
| `prompt_shared`               | `backfill`  |    71 | `2025-03-25T02:11:27Z` | `2026-04-29T03:59:13Z` |
| `second_session_started`      | `web`       |    19 | `2026-08-09T05:55:30Z` | `2026-11-17T07:19:33Z` |
| `plaza_prompt_published`      | `backfill`  |    15 | `2025-05-14T14:37:34Z` | `2025-07-21T00:18:30Z` |
| `template_saved`              | `templates` |     1 | `2026-10-09T12:10:21Z` | `2026-10-09T12:10:21Z` |
| `api_first_used` / `api_used` | `api`       |     0 | —                      | —                      |

- **Retention & Funnel Gap**: Only `19` `second_session_started` events exist versus `299` `session_started` events since `2026-08-07`, and only `1` `template_saved` event has been recorded (`2026-10-09`). `first_prompt_created` (`586` historical events vs `585` current prompt-creating users) reconciles within 1 deleted/pre-backfill account.

### 4.3 Content Governance Baseline (`prompt_template` & `plaza_prompts`)

- **`public.prompt_template` (`209` Legacy Rows)**:
  - `164 / 209` (`78.5%`) start with the 2023 `"I want you to act..."` boilerplate.
  - `21` rows have `length(system_prompt) < 300`, `5` normalized title duplicates exist, and multiple novelty/jailbreak entries (`DAN`, `Lunatic`, `Gaslighter`, `Drunk Person`, etc.) dilute SEO quality.
  - Stage 4 Action: retain IDs `1..209` for backward compatibility with `is_listed = false` (`noindex, nofollow`), and add `80` structured modern templates across `8` canonical categories (`is_listed = true`).
- **`public.plaza_prompts` (`15` Rows)**:
  - **Protected External Originals (Zero Modifications)**: `183f078e-dd3a-4e82-ba33-040b779efa66` (`BR_mrkt_female`), `36b5f4cd-cba9-4dd9-88f4-10df9983dc89` (`优化专家`), `32ff41aa-7b15-4866-93d8-c50260ec87da` (`Music Video Designer`).
  - **Official Account (`dda618d0-15e2-46b1-9d5a-b6f76589066e`)**: Profile currently uses `full_name = 'support'` and `username = NULL`. `10` official `plaza_prompts` rows contain NSFW companion roleplay (`Grok personas`) or leaked third-party system prompts (`Lovable`, `RooCode`, `ChatGPT 4o image safety policies`, `Grok 3`, `Bolt`, `Claude sonnet 4`, `Trae AI`, `Cline`, `Codex CLI`) and are scheduled for removal, while the two original image-style prompts (`AirBnB Isometric Icons`, `Inflated Baloon`) remain alongside newly curated `is_featured = true` showcase entries under `Promplify Team`.

---

## 5. Cloudflare Pages & Worker Runtime Env Gap

| Target                       | Environment  | Configured Env Var Keys                                            | Gap for Stage 4 Edge SEO (`S4-M3`)                                                |
| ---------------------------- | ------------ | ------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| Pages `promplify-web-portal` | `production` | `SENTRY_AUTH_TOKEN`, `VITE_SUPABASE_ANON_KEY`, `VITE_SUPABASE_URL` | Missing `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` for Pages Functions runtime |
| Pages `promplify-web-portal` | `preview`    | _(none)_                                                           | Missing `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`                             |
| Worker `promplify-api`       | `production` | `SUPABASE_URL`, `SUPABASE_ANON_KEY`                                | Ready                                                                             |
