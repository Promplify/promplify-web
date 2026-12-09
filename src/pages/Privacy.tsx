import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";
import { SEO } from "@/components/SEO";
import { Link } from "react-router-dom";

const SUBPROCESSORS = [
  {
    name: "Supabase",
    purpose: "PostgreSQL database hosting, user authentication, row-level security enforcement, and Edge Functions.",
  },
  {
    name: "Cloudflare",
    purpose: "Cloudflare Pages static web hosting, edge routing, web application firewall, and transactional email delivery.",
  },
  {
    name: "Google Analytics & Microsoft Clarity",
    purpose: "Aggregate site usage and interaction analytics on the production host to measure feature adoption and usability.",
  },
  {
    name: "Sentry",
    purpose: "Browser error telemetry and crash diagnostics configured with PII scrubbing (sendDefaultPii disabled).",
  },
  {
    name: "AI Prompt Optimization Endpoint",
    purpose: "Receives prompt text strictly when you explicitly click AI Optimize in the editor. Prompt content is never sent passively.",
  },
];

const POLICY_SECTIONS = [
  { id: "collect", label: "1. Information We Collect" },
  { id: "use", label: "2. How We Use Information" },
  { id: "security", label: "3. Security & Encryption" },
  { id: "subprocessors", label: "4. Subprocessors" },
  { id: "controls", label: "5. Export, Deletion & Opt-Out" },
  { id: "children", label: "6. Children's Privacy" },
  { id: "updates", label: "7. Policy Updates" },
  { id: "contact", label: "8. Contact Information" },
];

export default function Privacy() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-950">
      <SEO
        canonicalPath="/privacy/"
        title="Privacy Policy | Promplify"
        description="Learn how GuGuData, LLC collects, processes, stores, and protects your data when you use Promplify."
        keywords="Promplify privacy policy, GuGuData LLC privacy, data protection, subprocessors"
      />
      <Navigation />

      <main className="flex-1">
        <div className="border-b border-zinc-200 bg-[#FAFAFB] py-10 sm:py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-7">
            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#F5F3FF] text-[#4C1D95] border border-[#DDD6FE] text-xs font-medium mb-4">
              Legal &amp; Compliance
            </span>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-950 mb-3">Privacy Policy</h1>
            <p className="text-sm text-zinc-600">
              Effective date: December 9, 2026 &middot; Operated by <strong className="font-medium text-zinc-900">GuGuData, LLC</strong> (Delaware, USA)
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-7 py-10 sm:py-14 lg:grid lg:grid-cols-[240px_1fr] lg:gap-12">
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-6">
              <nav aria-label="Privacy policy sections" className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3">On this page</p>
                {POLICY_SECTIONS.map((item) => (
                  <a key={item.id} href={`#${item.id}`} className="block py-1.5 text-sm text-zinc-600 hover:text-[#2C106A] transition-colors">
                    {item.label}
                  </a>
                ))}
              </nav>

              <div className="rounded-xl border border-zinc-200 bg-[#FAFAFB] p-4 space-y-1.5 text-xs text-zinc-600">
                <p className="font-semibold text-zinc-900">Operator</p>
                <p>GuGuData, LLC (Delaware, USA)</p>
                <p>1111B S Governors Ave STE 3590, Dover, DE 19904</p>
              </div>
            </div>
          </aside>

          <article className="min-w-0 max-w-[78ch] space-y-10 text-zinc-700 leading-relaxed">
            <section className="space-y-3">
              <p className="text-base sm:text-lg text-zinc-800">
                Promplify is operated by <strong className="font-semibold text-zinc-950">GuGuData, LLC</strong>, 1111B S Governors Ave STE 3590, Dover, DE
                19904, United States (&ldquo;Promplify&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;). This Privacy Policy describes what data we collect, how it
                is processed, which subprocessors we use, and the controls available to you.
              </p>
            </section>

            <section id="collect" className="space-y-4 scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950">1. Information We Collect</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-zinc-200 bg-[#FAFAFB] p-5 space-y-2">
                  <h3 className="text-sm font-semibold text-zinc-950">Account &amp; Profile Data</h3>
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-zinc-600">
                    <li>Email address used for registration, authentication, and password recovery.</li>
                    <li>Optional profile details you provide, such as display name, username, and avatar URL.</li>
                    <li>OAuth account identifiers when you sign in with GitHub or Google.</li>
                  </ul>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-[#FAFAFB] p-5 space-y-2">
                  <h3 className="text-sm font-semibold text-zinc-950">Workspace &amp; Operational Data</h3>
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-zinc-600">
                    <li>Prompts, system/user instructions, version snapshots, categories, tags, and API tokens you create.</li>
                    <li>Publicly shared prompts you explicitly publish to Discover or share via private token links.</li>
                    <li>Basic usage metrics, attribution parameters, and browser error reports to keep the service reliable.</li>
                  </ul>
                </div>
              </div>
            </section>

            <section id="use" className="space-y-4 scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950">2. How We Use Information</h2>
              <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-zinc-600">
                <li>Authenticate your session, enforce row-level access controls, and sync your prompt workspace across devices.</li>
                <li>Serve versioned prompt retrieval requests over the Promplify REST API when authenticated with your Bearer token.</li>
                <li>Deliver transactional account emails (signup confirmation, password reset, security notices) and optional product announcements.</li>
                <li>Run AI prompt optimization only when you explicitly click the AI Optimize action inside the editor.</li>
                <li>Monitor availability, enforce rate limits, and diagnose client or server errors.</li>
              </ul>
            </section>

            <section id="security" className="space-y-4 scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950">3. Security &amp; Encryption</h2>
              <p className="text-sm sm:text-base text-zinc-600">
                All network traffic between your browser, API clients, and our infrastructure is protected using TLS encryption in transit. Stored database
                records and backups are protected by provider-managed encryption at rest and PostgreSQL row-level security policies.
              </p>
              <p className="text-sm sm:text-base text-zinc-600">
                Promplify does not currently offer client-side end-to-end zero-knowledge encryption (E2EE) or built-in multi-factor authentication (MFA) for
                email passwords. We rely on standard password hashing, OAuth provider security, scoped Bearer API tokens, and strict access controls.
              </p>
            </section>

            <section id="subprocessors" className="space-y-4 scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950">4. Subprocessors &amp; Third-Party Services</h2>
              <p className="text-sm sm:text-base text-zinc-600">
                We never sell, rent, or trade your personal information. To operate Promplify, we rely on the following infrastructure and service
                subprocessors:
              </p>
              <div className="overflow-hidden rounded-xl border border-zinc-200">
                <div className="divide-y divide-zinc-200">
                  {SUBPROCESSORS.map((item) => (
                    <div key={item.name} className="p-4 sm:px-5 bg-white flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6">
                      <div className="sm:w-56 shrink-0 text-sm font-semibold text-zinc-950">{item.name}</div>
                      <div className="text-sm text-zinc-600">{item.purpose}</div>
                    </div>
                  ))}
                </div>
              </div>
              <p className="text-xs text-zinc-500">
                We may also disclose information when required by applicable law, valid legal process, or to protect the security and rights of users and
                GuGuData, LLC.
              </p>
            </section>

            <section id="controls" className="space-y-4 scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950">5. Your Controls, Export, Deletion &amp; Opt-Out</h2>
              <div className="space-y-3 text-sm sm:text-base text-zinc-600">
                <p>
                  <strong className="font-semibold text-zinc-900">JSON Data Export:</strong> You can export your prompts, categories, and tags at any time as a
                  portable JSON file from your workspace or{" "}
                  <Link to="/settings" className="text-[#2C106A] hover:underline font-medium">
                    Account Settings
                  </Link>
                  .
                </p>
                <p>
                  <strong className="font-semibold text-zinc-900">Self-Service Account Deletion:</strong> You can permanently delete your account and associated
                  workspace data directly in{" "}
                  <Link to="/settings" className="text-[#2C106A] hover:underline font-medium">
                    /settings
                  </Link>
                  , or by contacting{" "}
                  <a href="mailto:privacy@promplify.com" className="text-[#2C106A] hover:underline font-medium">
                    privacy@promplify.com
                  </a>
                  .
                </p>
                <p>
                  <strong className="font-semibold text-zinc-900">Broadcast Email Opt-Out:</strong> Every product update or broadcast email includes a one-click{" "}
                  <code className="font-mono text-xs bg-zinc-100 px-1.5 py-0.5 rounded">List-Unsubscribe</code> link so you can opt out immediately without
                  affecting essential transactional account emails.
                </p>
                <p>
                  <strong className="font-semibold text-zinc-900">Public Shares:</strong> You can revoke Discover listings or private share links from your
                  workspace at any time.
                </p>
              </div>
            </section>

            <section id="children" className="space-y-3 scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950">6. Children&apos;s Privacy</h2>
              <p className="text-sm sm:text-base text-zinc-600">
                Promplify is not directed to individuals under 13 years of age (or the minimum digital consent age in your jurisdiction). If you believe a child
                has provided personal data to us, contact{" "}
                <a href="mailto:privacy@promplify.com" className="text-[#2C106A] hover:underline font-medium">
                  privacy@promplify.com
                </a>{" "}
                and we will promptly delete it.
              </p>
            </section>

            <section id="updates" className="space-y-3 scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950">7. Updates to This Policy</h2>
              <p className="text-sm sm:text-base text-zinc-600">
                We may revise this Privacy Policy as our platform, subprocessors, or legal obligations evolve. Any updates will be published on this page with
                an updated effective date, and material changes will be highlighted in the application or sent by email where appropriate.
              </p>
            </section>

            <section id="contact" className="rounded-xl border border-zinc-200 bg-[#FAFAFB] p-6 space-y-2 scroll-mt-24">
              <h2 className="text-lg font-semibold text-zinc-950">8. Contact Information</h2>
              <p className="text-sm text-zinc-600">GuGuData, LLC &middot; 1111B S Governors Ave STE 3590, Dover, DE 19904, United States</p>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm pt-1">
                <span>
                  Privacy inquiries:{" "}
                  <a href="mailto:privacy@promplify.com" className="text-[#2C106A] hover:underline font-medium">
                    privacy@promplify.com
                  </a>
                </span>
                <span>
                  General support:{" "}
                  <a href="mailto:support@promplify.com" className="text-[#2C106A] hover:underline font-medium">
                    support@promplify.com
                  </a>
                </span>
              </div>
            </section>
          </article>
        </div>
      </main>

      <Footer />
    </div>
  );
}
