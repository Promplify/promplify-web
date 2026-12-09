import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const curatedTemplates = [
  {
    category: "Coding",
    tokens: "~184 tokens",
    title: "PR Architecture & Security Reviewer",
    description: "Review diffs for correctness, auth boundaries, and performance regressions with ranked fixes.",
    snippet: "You are a principal {{language}} engineer reviewing a diff for {{service}}...",
    variables: "3 variables",
    to: "/templates/",
  },
  {
    category: "Writing",
    tokens: "~146 tokens",
    title: "Technical Changelog & Release Editor",
    description: "Turn raw commit logs and PR summaries into concise, customer-facing release notes.",
    snippet: "Transform the following merged PRs into grouped release notes for {{audience}}...",
    variables: "2 variables",
    to: "/templates/",
  },
  {
    category: "Data & SQL",
    tokens: "~162 tokens",
    title: "PostgreSQL Query & Index Auditor",
    description: "Analyze EXPLAIN plans, spot sequential scans, and recommend safe non-blocking indexes.",
    snippet: "Inspect this PostgreSQL {{pg_version}} query and EXPLAIN ANALYZE output...",
    variables: "2 variables",
    to: "/templates/",
  },
];

export const HowItWorks = () => {
  return (
    <section className="border-b border-[#E4E4E7] bg-[#FAFAFB] py-16" id="templates-preview">
      <div className="mx-auto max-w-7xl px-4 sm:px-7">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="text-[28px] font-semibold tracking-[-0.025em] text-[#09090B]">Curated prompt templates</h2>
            <p className="mt-1.5 max-w-[720px] text-[15px] text-[#52525B]">
              Structured, ready-to-adapt templates across coding, writing, research, data, and marketing.
            </p>
          </div>
          <Link
            to="/templates/"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3.5 text-sm font-medium whitespace-nowrap text-[#09090B] transition-colors hover:border-[#D4D4D8] hover:bg-[#FAFAFB]"
          >
            Browse all templates
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {curatedTemplates.map((template) => (
            <div
              key={template.title}
              className="flex h-full flex-col rounded-[10px] border border-[#E4E4E7] bg-white p-5 transition-colors hover:border-[#D4D4D8]"
            >
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="rounded-[5px] bg-[#F5F3FF] px-2 py-0.5 text-xs font-medium text-[#4C1D95]">{template.category}</span>
                <span className="font-mono text-xs text-[#71717A]">{template.tokens}</span>
              </div>
              <h3 className="mb-1.5 text-base font-semibold text-[#09090B]">{template.title}</h3>
              <p className="mb-3.5 text-[13.5px] leading-relaxed text-[#52525B]">{template.description}</p>
              <div className="mb-4 flex-1 rounded-[7px] border border-[#E4E4E7] bg-[#FAFAFB] px-3 py-2.5 font-mono text-xs leading-relaxed text-[#52525B]">
                {template.snippet}
              </div>
              <div className="mt-auto flex items-center justify-between text-[13px]">
                <Link to={template.to} className="inline-flex items-center gap-1 font-medium text-[#2C106A] transition-colors hover:text-[#1E0B4B]">
                  Open template
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <span className="font-normal text-[#71717A]">{template.variables}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
