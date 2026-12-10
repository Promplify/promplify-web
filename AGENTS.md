# Repository Guidelines

## Project Structure & Module Organization
This repository has three main parts:
- `src/`: React + TypeScript frontend.
  - `pages/` for route-level screens.
  - `components/` for reusable UI blocks (`ui/` holds shadcn-style primitives).
  - `services/` for API-facing logic.
  - `lib/` and `utils/` for shared helpers.
  - `types/` for TypeScript domain models.
- `supabase/`: database and backend assets (`migrations/`, `functions/`).
- `cloudflare-worker/`: optional Cloudflare Worker API service.

Static assets are in `public/`. Root config lives in files like `vite.config.ts`, `tailwind.config.ts`, and `eslint.config.js`.

## Build, Test, and Development Commands
- `npm ci`: install exact lockfile dependencies (Node `>=22.16.0`, pinned in `.node-version`).
- `npm run dev`: start Vite dev server on port `8080`.
- `npm run build`: production build to `dist/` plus static route HTML generation.
- `npm run build:dev`: development-mode build.
- `npm run lint` / `npm run lint:fix`: run/fix ESLint (`--max-warnings=0`).
- `npm run type-check`: run TypeScript checks across `tsconfig.app.json` and `tsconfig.node.json`.
- `npm run test`: run the Node test suite (`tests/*.test.mjs`).
- `npm run check`: run `type-check`, `lint`, `test`, and `format:check`.
- `npm run clean`: remove build cache artifacts.

Worker commands:
- `cd cloudflare-worker && npm ci`: install Worker dependencies.
- `cd cloudflare-worker && npm run type-check`: type-check the public API Worker.
- `cd cloudflare-worker && npm run dev`: run Worker locally.
- `cd cloudflare-worker && npm run deploy`: deploy Worker.

## Coding Style & Naming Conventions
- Language: TypeScript (`.ts`/`.tsx`), React function components.
- Indentation: 2 spaces; keep functions focused and reusable.
- Naming:
  - Components/files: `PascalCase` (for example, `PromptEditor.tsx`).
  - Hooks: `useXxx` (for example, `use-mobile.tsx` exports hook APIs).
  - Variables/functions: `camelCase`.
- Use ESLint as the source of truth for style and quality rules.

## Testing Guidelines
- Run `npm run check && npm run build` for application, dependency, or build changes.
- For database or RLS changes, run `npx supabase db reset`, `npx supabase db lint --local --level warning --fail-on warning`, `node scripts/test-profile-privacy.mjs`, and `node scripts/test-profile-e2e.mjs`.
- Smoke-check affected pages for visible or interaction changes; documentation-only edits need formatting and link checks.
- Add or expand automated tests under `tests/*.test.mjs` (or colocated `*.test.ts` / `*.test.tsx`) for behavioral changes.

## Commit & Pull Request Guidelines
- Use concise Conventional Commit style: `type(scope): subject`.
- Preferred types: `feat`, `fix`, `refactor`, `docs`, `chore`.
- Keep subject imperative and under 50 characters.
- PRs should include:
  - What changed and why.
  - Linked issue(s).
  - UI screenshots/GIFs for visual changes.
  - Notes for schema/env updates (for example, new Supabase migrations).

## Security & Configuration Tips
- Never commit secrets from `.env`; keep `.env.example` updated.
- Use platform secret managers for production values:
  - Supabase secrets (`supabase secrets set ...`)
  - Cloudflare Worker secrets (`wrangler secret put ...`)

## Production Architecture & Maintenance Invariants
- **Ownership & Licensing**: Hosted `promplify.com` is operated by **GuGuData, LLC** (Delaware, USA) under the **MIT License**. Keep operator disclosures, `/about/`, `/changelog/`, `/privacy/`, and `/terms/` accurate.
- **Email & AI Boundaries**:
  - Transactional Auth email uses `mail.promplify.com` (Supabase Custom SMTP) with 5 branded HTML templates in `supabase/templates/*.html`. Do not introduce third-party marketing/broadcast email providers without explicit approval.
  - `supabase/functions/optimize-system-prompt` calls the configured OpenAI-compatible gateway (`OPENAI_BASE_URL`, `OPENAI_MODEL`, `OPENAI_API_KEY`) with server-enforced daily quota via `optimize_prompt_daily_limit`.
- **Layout & File Size**:
  - `/dashboard` uses a full-width app shell (`DashboardHeader` / `DashboardFooter` without `max-w-7xl`), separated prompt cards on `#F4F4F6/80`, responsive full-height split editor (`PromptEditor` + `PromptInspector`), and modular files under 1,000 lines.
  - Public routes and `/settings` share the `max-w-7xl` rail aligned with `Navigation` and `Footer`.
- **Dependabot Policy**: Keep `ignore: update-types: ["version-update:semver-major"]` in `.github/dependabot.yml` so weekly minor/patch groups stay green without recurring breaking major PR noise.
