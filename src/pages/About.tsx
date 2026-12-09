import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";
import { SEO } from "@/components/SEO";
import { ArrowRight, Building2, Code2, FileJson, GitBranch, Mail, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

const principles = [
  {
    icon: GitBranch,
    title: "Prompts deserve version control",
    description:
      "Production prompts evolve just like source code. Promplify tracks system instructions, variables, and revision snapshots so teams can iterate without losing working baselines.",
  },
  {
    icon: FileJson,
    title: "Portability without lock-in",
    description:
      "Your prompt library belongs to you. Export your entire workspace as structured JSON at any time, or self-host the entire stack on your own Supabase project.",
  },
  {
    icon: Code2,
    title: "Open source under the MIT License",
    description:
      "The web application, database migrations, Edge Functions, and Cloudflare Worker REST API are publicly auditable and free to run under the permissive MIT License.",
  },
];

export default function About() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#09090B]">
      <SEO
        canonicalPath="/about/"
        title="About | Promplify"
        description="Learn about Promplify's open-source prompt management mission, MIT License, self-hosting architecture, and operator disclosure (GuGuData, LLC)."
        keywords="about Promplify, open source prompt manager, MIT license, GuGuData LLC, self-hosted prompt library"
      />
      <Navigation />

      <main className="flex-1">
        <section className="border-b border-[#E4E4E7] bg-linear-to-b from-[#FAFAFB] to-white py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-7">
            <div className="mb-4 inline-flex items-center rounded-md border border-[#DDD6FE] bg-[#F5F3FF] px-2.5 py-1 text-[13px] font-medium text-[#4C1D95]">
              About Promplify
            </div>
            <h1 className="max-w-4xl text-balance text-3xl leading-[1.15] font-semibold tracking-[-0.03em] text-[#09090B] sm:text-4xl">
              An open-source workspace for repeatable AI prompts.
            </h1>
            <p className="mt-4 max-w-2xl text-[15px] leading-[1.65] text-[#52525B] sm:text-[17px]">
              Promplify gives individuals and engineering teams a clean, model-agnostic place to write, version, share, and serve prompts over HTTPS without
              scattering instructions across chat tabs or hardcoding strings into application deployments.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/dashboard"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#2C106A] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1E0B4B]"
              >
                Open Workspace
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="https://github.com/Promplify/promplify-web"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#E4E4E7] bg-white px-4 text-sm font-medium text-[#09090B] transition-colors hover:border-[#D4D4D8] hover:bg-[#FAFAFB]"
              >
                View Source on GitHub
              </a>
            </div>
          </div>
        </section>

        <section className="border-b border-[#E4E4E7] bg-white py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-7">
            <div className="mb-8">
              <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#09090B]">Open-source principles</h2>
              <p className="mt-1.5 max-w-2xl text-[15px] text-[#52525B]">
                Designed to stay lightweight, inspectable, and portable whether you use the hosted workspace or deploy your own instance.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {principles.map((item) => (
                <div key={item.title} className="flex h-full flex-col rounded-[10px] border border-[#E4E4E7] bg-white p-6">
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DDD6FE] bg-[#F5F3FF] text-[#4C1D95]">
                    <item.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mb-2 text-base font-semibold text-[#09090B]">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-[#52525B]">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-[#E4E4E7] bg-[#FAFAFB] py-14 sm:py-16">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:px-7 lg:grid-cols-2">
            <div className="flex h-full flex-col rounded-xl border border-[#E4E4E7] bg-white p-6">
              <div className="mb-3 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.06em] text-[#4C1D95] uppercase">
                <Code2 className="h-4 w-4" aria-hidden="true" />
                <span>Self-Hosting &amp; MIT License</span>
              </div>
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#09090B]">Run Promplify on your own infrastructure</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                Promplify is built with React, TypeScript, Vite, Tailwind CSS, and Supabase (PostgreSQL with Row Level Security, Auth, and Edge Functions),
                alongside an optional Cloudflare Worker REST API for pinned prompt delivery.
              </p>
              <ul className="mt-4 space-y-2 text-sm text-[#52525B]">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2C106A]" />
                  <span>Full database schema, RLS policies, and security verification scripts included in the repository.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2C106A]" />
                  <span>Permissive MIT License for both personal evaluation and commercial internal tooling.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2C106A]" />
                  <span>No proprietary data formats &mdash; import and export prompts cleanly as JSON.</span>
                </li>
              </ul>
              <div className="mt-6 flex flex-wrap gap-3 pt-2">
                <a
                  href="https://github.com/Promplify/promplify-web/blob/main/LICENSE"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white px-3.5 text-sm font-medium text-[#09090B] transition-colors hover:border-[#D4D4D8] hover:bg-[#FAFAFB]"
                >
                  Read MIT License
                </a>
                <Link
                  to="/api-docs/"
                  className="inline-flex h-9 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white px-3.5 text-sm font-medium text-[#09090B] transition-colors hover:border-[#D4D4D8] hover:bg-[#FAFAFB]"
                >
                  API Documentation
                </Link>
              </div>
            </div>

            <div className="flex h-full flex-col rounded-xl border border-[#E4E4E7] bg-white p-6">
              <div className="mb-3 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.06em] text-[#4C1D95] uppercase">
                <Building2 className="h-4 w-4" aria-hidden="true" />
                <span>Operator Disclosure</span>
              </div>
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#09090B]">Operated and maintained by GuGuData, LLC</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                The hosted service at <span className="font-mono text-xs text-[#09090B]">promplify.com</span> is operated by GuGuData, LLC, a company registered
                in the State of Delaware, United States.
              </p>

              <dl className="mt-5 space-y-3 rounded-lg border border-[#E4E4E7] bg-[#FAFAFB] p-4 text-sm">
                <div>
                  <dt className="text-xs font-medium tracking-wide text-[#71717A] uppercase">Legal Entity</dt>
                  <dd className="mt-0.5 font-medium text-[#09090B]">GuGuData, LLC (Delaware, USA)</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium tracking-wide text-[#71717A] uppercase">Registered Address</dt>
                  <dd className="mt-0.5 text-[#52525B]">1111B S Governors Ave STE 3590, Dover, DE 19904, United States</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium tracking-wide text-[#71717A] uppercase">Support &amp; Security Contact</dt>
                  <dd className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1">
                    <a href="mailto:support@promplify.com" className="inline-flex items-center gap-1.5 font-medium text-[#2C106A] hover:underline">
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      support@promplify.com
                    </a>
                    <a href="mailto:privacy@promplify.com" className="inline-flex items-center gap-1.5 font-medium text-[#2C106A] hover:underline">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      privacy@promplify.com
                    </a>
                  </dd>
                </div>
              </dl>

              <div className="mt-auto flex flex-wrap gap-4 pt-5 text-sm">
                <Link to="/privacy/" className="font-medium text-[#2C106A] hover:underline">
                  Privacy Policy
                </Link>
                <Link to="/terms/" className="font-medium text-[#2C106A] hover:underline">
                  Terms of Service
                </Link>
                <Link to="/changelog/" className="font-medium text-[#2C106A] hover:underline">
                  Changelog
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
