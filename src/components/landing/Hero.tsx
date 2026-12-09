import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const workspacePrompts = [
  { title: "PR Architecture Reviewer", meta: "v1.4.0 · 184 tokens", active: true },
  { title: "SQL Query Optimizer", meta: "v1.2.0 · 142 tokens", active: false },
  { title: "Release Notes Editor", meta: "v2.0.1 · 118 tokens", active: false },
  { title: "Customer Bug Triage", meta: "v1.0.0 · 96 tokens", active: false },
];

const detectedVariables = [
  { name: "{{language}}", value: "TypeScript" },
  { name: "{{service_name}}", value: "billing-worker" },
  { name: "{{output_format}}", value: "Markdown checklist" },
];

const launchTargets = ["ChatGPT", "Claude", "Gemini", "Perplexity"];

export const Hero = () => {
  return (
    <section className="border-b border-[#E4E4E7] bg-linear-to-b from-[#FAFAFB] to-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-7">
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-md border border-[#DDD6FE] bg-[#F5F3FF] px-2.5 py-1 text-[13px] font-medium text-[#4C1D95]">
            MIT Open Source &middot; Prompt Library &amp; Versioned API
          </div>

          <h1 className="mb-4 text-[clamp(28px,3.1vw,44px)] leading-[1.12] font-semibold tracking-[-0.03em] text-[#09090B] min-[1200px]:whitespace-nowrap xl:whitespace-nowrap">
            Version, reuse, and ship AI prompts from one workspace.
          </h1>

          <p className="mb-6 max-w-[780px] text-[15px] leading-[1.6] text-[#52525B] sm:text-[17px]">
            Keep system prompts, variables, and revision history organized instead of buried in chat threads. Launch directly into ChatGPT, Claude, Gemini, or
            Perplexity, or fetch pinned versions via REST API.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/dashboard"
              className="inline-flex h-[42px] items-center justify-center gap-2 rounded-lg bg-[#2C106A] px-[18px] text-sm font-medium whitespace-nowrap text-white transition-colors hover:bg-[#1E0B4B]"
            >
              Open Workspace
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/templates/"
              className="inline-flex h-[42px] items-center justify-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-[18px] text-sm font-medium whitespace-nowrap text-[#09090B] transition-colors hover:border-[#D4D4D8] hover:bg-[#FAFAFB]"
            >
              Browse Templates
            </Link>
            <a
              href="https://github.com/Promplify/promplify-web"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden h-[42px] items-center justify-center gap-2 rounded-lg px-[14px] text-sm font-medium whitespace-nowrap text-[#52525B] transition-colors hover:bg-[#FAFAFB] hover:text-[#09090B] sm:inline-flex"
            >
              View on GitHub
            </a>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#71717A]">
            <span>Free &amp; self-hostable</span>
            <span aria-hidden="true">&middot;</span>
            <span>Full JSON import &amp; export</span>
            <span aria-hidden="true">&middot;</span>
            <span>Maintained by GuGuData, LLC</span>
          </div>
        </div>

        <div className="mt-10 overflow-hidden rounded-xl border border-[#E4E4E7] bg-white shadow-[0_12px_32px_-12px_rgba(9,9,11,0.08),0_1px_3px_rgba(9,9,11,0.04)]">
          <div className="flex h-11 items-center justify-between gap-3 border-b border-[#E4E4E7] bg-[#FAFAFB] px-4">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#E4E4E7]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#E4E4E7]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#E4E4E7]" />
            </div>
            <div className="truncate font-mono text-xs text-[#71717A]">promplify.com/dashboard</div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="hidden rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-xs font-medium text-[#09090B] sm:inline-flex">
                Open in AI &#9662;
              </span>
              <span className="hidden rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-xs font-medium text-[#09090B] sm:inline-flex">Share</span>
              <span className="inline-flex rounded-md border border-[#2C106A] bg-[#2C106A] px-2.5 py-1 text-xs font-medium text-white">Save v1.4.0</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:min-h-[310px] lg:grid-cols-[240px_1fr_240px]">
            <div className="hidden border-r border-[#E4E4E7] bg-[#FAFAFB] p-3.5 lg:block">
              <div className="mb-3 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs text-[#71717A]">Search prompts, body, tags...</div>
              <div className="space-y-1">
                {workspacePrompts.map((item) => (
                  <div
                    key={item.title}
                    className={
                      item.active
                        ? "rounded-[7px] border border-[#E4E4E7] bg-white px-2.5 py-2 shadow-[0_1px_2px_rgba(9,9,11,0.03)]"
                        : "rounded-[7px] px-2.5 py-2"
                    }
                  >
                    <div className="text-[13px] font-semibold text-[#09090B]">{item.title}</div>
                    <div className="mt-0.5 font-mono text-[11px] text-[#71717A]">{item.meta}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="min-w-0 p-4 sm:p-5">
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                <span className="text-base font-semibold tracking-[-0.01em] text-[#09090B]">PR Architecture Reviewer</span>
                <span className="rounded-[5px] bg-[#F5F3FF] px-2 py-0.5 font-mono text-[11px] font-medium text-[#4C1D95]">v1.4.0 &middot; 4 revisions</span>
              </div>
              <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFB] p-3.5 font-mono text-[12.5px] leading-[1.65] text-[#27272A]">
                You are a principal <span className="rounded bg-[#EDE9FE] px-1.5 py-0.5 font-medium text-[#4C1D95]">{"{{language}}"}</span> engineer reviewing a
                pull request for <span className="rounded bg-[#EDE9FE] px-1.5 py-0.5 font-medium text-[#4C1D95]">{"{{service_name}}"}</span>.
                <br />
                <br />
                1. Identify correctness bugs, auth boundary flaws, and N+1 queries.
                <br />
                2. Rank findings by severity (P0 / P1 / P2) with exact line references.
                <br />
                3. Propose minimal, drop-in patches rather than full rewrites.
                <br />
                <br />
                Output format: <span className="rounded bg-[#EDE9FE] px-1.5 py-0.5 font-medium text-[#4C1D95]">{"{{output_format}}"}</span>
              </div>
            </div>

            <div className="hidden border-l border-[#E4E4E7] bg-white p-4 lg:block">
              <div className="mb-2.5 text-[11px] font-semibold tracking-[0.06em] text-[#71717A] uppercase">Variables (3 detected)</div>
              <div className="space-y-2.5">
                {detectedVariables.map((variable) => (
                  <div key={variable.name}>
                    <div className="mb-1 font-mono text-[11px] text-[#52525B]">{variable.name}</div>
                    <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAFB] px-2 py-1.5 text-xs text-[#09090B]">{variable.value}</div>
                  </div>
                ))}
              </div>
              <div className="mt-3.5 mb-2.5 text-[11px] font-semibold tracking-[0.06em] text-[#71717A] uppercase">Launch With Filled Values</div>
              <div className="grid grid-cols-2 gap-1.5">
                {launchTargets.map((target) => (
                  <div key={target} className="rounded-md border border-[#E4E4E7] bg-white px-2 py-1.5 text-center text-[11.5px] font-medium text-[#09090B]">
                    {target}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
