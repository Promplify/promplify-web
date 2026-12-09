import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";
import { SEO } from "@/components/SEO";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

interface ChangelogEntry {
  version: string;
  date: string;
  tag: string;
  title: string;
  summary: string;
  items: string[];
}

const changelogEntries: ChangelogEntry[] = [
  {
    version: "v2.0.0",
    date: "December 9, 2026",
    tag: "Major Release",
    title: "Promplify v2: Editorial Light UI, Workbench v2, 80 curated templates & 4-platform AI launch",
    summary:
      "Complete v2 platform upgrade uniting an Editorial Developer Light interface, redesigned prompt workbench with {{variable}} support, curated templates, Edge SEO, transactional auth emails, and 4-platform AI launch.",
    items: [
      "Unified Editorial Developer Light UI across every public route, auth flow, and workbench page with sticky navigation, zero-CLS loading shells, and dedicated /about/ and /changelog/ pages.",
      "Aligned Privacy Policy and Terms of Service with GuGuData, LLC operator disclosures, accurate subprocessor/encryption details, MIT open-source licensing, and 100% user prompt ownership with full commercial rights.",
      "Refactored Workbench v2 with automatic {{variable}} detection and live fill preview, automatic SemVer revision snapshots, full-field search (title, description, system/user prompts, and tags) with Favorites filtering, dirty-state navigation guards, and fixed /reset-password recovery sessions.",
      "Unified /settings across Profile, API Tokens, JSON Import/Export, and self-service account deletion, and upgraded AI Optimize to OpenAI-compatible models with variable preservation and a server-enforced 20/UTC-day limit.",
      "Configured dedicated transactional auth email delivery over mail.promplify.com SMTP with 5 branded Editorial Light HTML templates (confirmation, recovery, magic link, email change, and invite).",
      "Published 80 structured templates across 8 categories (Coding, Writing, Marketing, Research, Data & SQL, Product, Support, Workflows) with /templates/:category/ pages and curated Discover showcase items.",
      "Added Cloudflare Pages Edge SEO injection for template and Discover detail pages, dynamic /sitemap.xml generation, and strict noindex enforcement for private /share/:token and unlisted routes.",
      "Shipped one-click 4-platform AI launch (ChatGPT, Claude, Gemini, Perplexity) across Workbench, Templates, Discover, and Share pages with non-truncating clipboard fallback for Gemini and long prompts.",
    ],
  },
  {
    version: "v1.3.0",
    date: "December 7, 2026",
    tag: "Performance",
    title: "Zero-SDK public template browsing & deferred client telemetry",
    summary: "Removed synchronous SDK and tokenizer bundles from initial public page loads so landing and template routes render fast with minimal JavaScript.",
    items: [
      "Fetched public prompt templates directly over Supabase REST endpoints with zero synchronous Supabase client import on / and /templates/.",
      "Replaced synchronous gpt-tokenizer imports on public listing pages with a lightweight client-side token estimator.",
      "Deferred third-party analytics and Sentry initialization until after initial render and user interaction.",
    ],
  },
  {
    version: "v1.2.0",
    date: "October 18, 2026",
    tag: "Security & Privacy",
    title: "Strict Row Level Security contracts & public author isolation",
    summary: "Hardened database access paths with explicit security contracts, scoped API token RPCs, and automated PostgreSQL/HTTP isolation tests.",
    items: [
      "Restricted public profile exposure to an explicit public_authors surface rather than exposing private user account rows.",
      "Added automated SQL contract checks and end-to-end multi-tenant isolation tests for prompts, shares, and API tokens.",
      "Enforced strict CORS and bearer-token validation on the REST API endpoint for retrieving pinned prompt versions.",
    ],
  },
  {
    version: "v1.0.0",
    date: "January 2025",
    tag: "Initial Release",
    title: "Open-source prompt workspace, version history & REST API",
    summary: "Launched Promplify as an MIT-licensed workspace for storing system prompts, tracking revisions, counting tokens, and querying versions via API.",
    items: [
      "Prompt library with categories, tags, favorites, revision history snapshots, and full JSON workspace import/export.",
      "Public template gallery (/templates/), community prompt discovery (/discover/), and shareable read-only prompt links.",
      "Scoped API tokens for fetching specific prompt revisions over HTTPS JSON endpoints.",
    ],
  },
];

export default function Changelog() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#09090B]">
      <SEO
        canonicalPath="/changelog/"
        title="Changelog | Promplify"
        description="Product release notes, architecture updates, security milestones, and performance improvements for Promplify."
        keywords="Promplify changelog, release notes, prompt management updates, open source roadmap"
      />
      <Navigation />

      <main className="flex-1">
        <section className="border-b border-[#E4E4E7] bg-linear-to-b from-[#FAFAFB] to-white py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-7">
            <div className="mb-4 inline-flex items-center rounded-md border border-[#DDD6FE] bg-[#F5F3FF] px-2.5 py-1 text-[13px] font-medium text-[#4C1D95]">
              Release Timeline
            </div>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <h1 className="text-3xl leading-[1.15] font-semibold tracking-[-0.03em] text-[#09090B] sm:text-4xl">Changelog</h1>
                <p className="mt-3 max-w-2xl text-[15px] leading-[1.6] text-[#52525B] sm:text-[17px]">
                  Key milestones across the Promplify workspace, public templates, REST API, and security architecture.
                </p>
              </div>
              <a
                href="https://github.com/Promplify/promplify-web/commits/main"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3.5 text-sm font-medium whitespace-nowrap text-[#09090B] transition-colors hover:border-[#D4D4D8] hover:bg-[#FAFAFB]"
              >
                View commit log
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        <section className="border-b border-[#E4E4E7] bg-white py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-7">
            <div className="relative space-y-8 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-px before:bg-[#E4E4E7] md:before:left-[188px]">
              {changelogEntries.map((entry) => (
                <article key={entry.version} className="relative grid grid-cols-1 gap-4 pl-7 md:grid-cols-[172px_1fr] md:gap-10 md:pl-0">
                  <div className="md:pr-4 md:text-right">
                    <span
                      className="absolute top-1.5 left-0 h-3.5 w-3.5 rounded-full border-2 border-[#2C106A] bg-white md:left-[181.5px]"
                      aria-hidden="true"
                    />
                    <time className="block text-sm font-medium text-[#09090B]">{entry.date}</time>
                    <span className="mt-1 inline-block rounded-[5px] bg-[#F5F3FF] px-2 py-0.5 font-mono text-xs font-medium text-[#4C1D95]">
                      {entry.version}
                    </span>
                  </div>

                  <div className="rounded-xl border border-[#E4E4E7] bg-white p-6">
                    <div className="mb-2.5 flex flex-wrap items-center gap-2">
                      <span className="rounded-[5px] border border-[#E4E4E7] bg-[#FAFAFB] px-2 py-0.5 text-xs font-medium text-[#52525B]">{entry.tag}</span>
                    </div>
                    <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#09090B]">{entry.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#52525B]">{entry.summary}</p>
                    <ul className="mt-4 space-y-2 border-t border-[#E4E4E7] pt-4 text-sm text-[#52525B]">
                      {entry.items.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2C106A]" />
                          <span className="leading-relaxed">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E4E4E7] bg-[#FAFAFB] p-6">
              <div>
                <h2 className="text-base font-semibold text-[#09090B]">Ready to try the workspace?</h2>
                <p className="mt-1 text-sm text-[#52525B]">Create, version, and export your AI prompts with full ownership.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/templates/"
                  className="inline-flex h-9 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white px-3.5 text-sm font-medium text-[#09090B] transition-colors hover:border-[#D4D4D8] hover:bg-[#FAFAFB]"
                >
                  Browse Templates
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#2C106A] px-3.5 text-sm font-medium text-white transition-colors hover:bg-[#1E0B4B]"
                >
                  Open Workspace
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
