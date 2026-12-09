import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";
import { SEO } from "@/components/SEO";

const TERMS_SECTIONS = [
  { id: "acceptance", label: "1. Acceptance of Terms" },
  { id: "ownership", label: "2. Prompt Ownership" },
  { id: "license", label: "3. Open-Source License" },
  { id: "discover", label: "4. Community Discover" },
  { id: "acceptable-use", label: "5. Acceptable Use" },
  { id: "accounts", label: "6. Accounts & Tokens" },
  { id: "disclaimer", label: "7. Disclaimer & Liability" },
  { id: "governing-law", label: "8. Governing Law" },
];

export default function Terms() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-950">
      <SEO
        canonicalPath="/terms/"
        title="Terms of Service | Promplify"
        description="Read Promplify's Terms of Service covering prompt ownership, MIT open-source licensing, Discover display permissions, acceptable use, and Delaware governing law."
        keywords="Promplify terms of service, GuGuData LLC terms, MIT license, prompt ownership"
      />
      <Navigation />

      <main className="flex-1">
        <div className="border-b border-zinc-200 bg-[#FAFAFB] py-10 sm:py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-7">
            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#F5F3FF] text-[#4C1D95] border border-[#DDD6FE] text-xs font-medium mb-4">
              Legal &amp; Compliance
            </span>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-950 mb-3">Terms of Service</h1>
            <p className="text-sm text-zinc-600">
              Effective date: December 9, 2026 &middot; Operated by <strong className="font-medium text-zinc-900">GuGuData, LLC</strong> (Delaware, USA)
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-7 py-10 sm:py-14 lg:grid lg:grid-cols-[240px_1fr] lg:gap-12">
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-6">
              <nav aria-label="Terms of service sections" className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3">On this page</p>
                {TERMS_SECTIONS.map((item) => (
                  <a key={item.id} href={`#${item.id}`} className="block py-1.5 text-sm text-zinc-600 hover:text-[#2C106A] transition-colors">
                    {item.label}
                  </a>
                ))}
              </nav>

              <div className="rounded-xl border border-zinc-200 bg-[#FAFAFB] p-4 space-y-1.5 text-xs text-zinc-600">
                <p className="font-semibold text-zinc-900">Governing Jurisdiction</p>
                <p>State of Delaware, United States</p>
                <p>GuGuData, LLC</p>
              </div>
            </div>
          </aside>

          <article className="min-w-0 max-w-[78ch] space-y-10 text-zinc-700 leading-relaxed">
            <section id="acceptance" className="space-y-3 scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950">1. Acceptance of Terms</h2>
              <p className="text-sm sm:text-base text-zinc-600">
                By accessing or using Promplify (promplify.com and its associated APIs), operated by{" "}
                <strong className="font-semibold text-zinc-900">GuGuData, LLC</strong>, 1111B S Governors Ave STE 3590, Dover, DE 19904, United States, you
                agree to be bound by these Terms of Service. If you do not agree, please discontinue use of the hosted service.
              </p>
            </section>

            <section id="ownership" className="space-y-3 scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950">2. Prompt Ownership &amp; Commercial Rights</h2>
              <p className="text-sm sm:text-base text-zinc-600">
                You retain <strong className="font-semibold text-zinc-900">100% ownership and full commercial rights</strong> over all prompts, instructions,
                templates, and data that you create, edit, import, or store in your Promplify workspace. You may export, copy, modify, publish, or commercially
                deploy your prompts in any application or workflow without restriction from Promplify.
              </p>
            </section>

            <section id="license" className="space-y-3 scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950">3. Open-Source Software License</h2>
              <p className="text-sm sm:text-base text-zinc-600">
                The Promplify application source code is open source and licensed under the <strong className="font-semibold text-zinc-900">MIT License</strong>{" "}
                at{" "}
                <a
                  href="https://github.com/Promplify/promplify-web"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#2C106A] hover:underline font-medium"
                >
                  github.com/Promplify/promplify-web
                </a>
                . You are free to inspect, copy, modify, self-host, and use the software in personal or commercial environments in accordance with the MIT
                License terms.
              </p>
            </section>

            <section id="discover" className="space-y-3 scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950">4. Community Discover &amp; Shared Links</h2>
              <p className="text-sm sm:text-base text-zinc-600">
                When you choose to publish a prompt to the public Discover library or generate a public share link, you grant GuGuData, LLC a{" "}
                <strong className="font-semibold text-zinc-900">revocable, non-exclusive, worldwide display license</strong> to host, display, and allow other
                users to view or fork that shared prompt on Promplify. You may revoke this license at any time by removing the prompt from Discover or deleting
                your share link.
              </p>
            </section>

            <section id="acceptable-use" className="space-y-3 scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950">5. Acceptable Use</h2>
              <p className="text-sm sm:text-base text-zinc-600">You agree not to use the hosted Promplify service to:</p>
              <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-zinc-600">
                <li>Store, publish, or distribute illegal, defamatory, sexually explicit, abusive, or infringing content.</li>
                <li>Share third-party confidential credentials, private keys, or leaked proprietary system prompts without authorization.</li>
                <li>Circumvent API or AI optimization rate limits, probe for vulnerabilities without authorization, or disrupt service availability.</li>
                <li>Impersonate another person or misrepresent affiliation with GuGuData, LLC.</li>
              </ul>
            </section>

            <section id="accounts" className="space-y-3 scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950">6. Accounts, API Tokens &amp; Termination</h2>
              <p className="text-sm sm:text-base text-zinc-600">
                You are responsible for safeguarding your account credentials and Bearer API tokens. We reserve the right to suspend or remove public Discover
                entries or accounts that violate these Terms or threaten platform security. You may export your data and delete your account at any time in
                Settings.
              </p>
            </section>

            <section id="disclaimer" className="space-y-3 scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950">7. Disclaimer &amp; Limitation of Liability</h2>
              <p className="text-sm sm:text-base text-zinc-600">
                Promplify is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without warranties of any kind, express or implied. You are
                solely responsible for reviewing prompts and AI model outputs before relying on them in production, legal, medical, financial, or other
                sensitive contexts. To the maximum extent permitted by law, GuGuData, LLC shall not be liable for indirect, incidental, special, consequential,
                or punitive damages arising from use of the service.
              </p>
            </section>

            <section id="governing-law" className="space-y-3 scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950">8. Governing Law &amp; Changes</h2>
              <p className="text-sm sm:text-base text-zinc-600">
                These Terms are governed by and construed in accordance with the laws of the{" "}
                <strong className="font-semibold text-zinc-900">State of Delaware, United States</strong>, without regard to conflict-of-law principles. We may
                update these Terms from time to time by posting a revised version on this page with an updated effective date.
              </p>
            </section>

            <section className="rounded-xl border border-zinc-200 bg-[#FAFAFB] p-6 space-y-2">
              <h2 className="text-lg font-semibold text-zinc-950">Questions About These Terms?</h2>
              <p className="text-sm text-zinc-600">GuGuData, LLC &middot; 1111B S Governors Ave STE 3590, Dover, DE 19904, United States</p>
              <p className="text-sm text-zinc-600">
                Contact:{" "}
                <a href="mailto:support@promplify.com" className="text-[#2C106A] hover:underline font-medium">
                  support@promplify.com
                </a>
              </p>
            </section>
          </article>
        </div>
      </main>

      <Footer />
    </div>
  );
}
