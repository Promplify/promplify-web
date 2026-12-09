import { Footer } from "@/components/landing/Footer";
import { Navigation } from "@/components/landing/Navigation";
import { SEO } from "@/components/SEO";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Check, ChevronRight, Copy } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

const AUTH_HEADER_SNIPPET = "Authorization: Bearer $PROMPLIFY_API_TOKEN";
const ENDPOINT_SNIPPET = "GET https://api.promplify.com/prompts/{promptId}?version={version}";
const RESPONSE_JSON_SNIPPET = `{
  "title": "PR Architecture Reviewer",
  "description": "Structured pull request review rubric",
  "content": "",
  "version": "1.0.0",
  "token_count": 184,
  "performance": 0,
  "is_favorite": true,
  "model": "gpt-4",
  "temperature": 0.7,
  "max_tokens": 2000,
  "created_at": "2026-12-01T10:15:00Z",
  "updated_at": "2026-12-07T14:22:00Z",
  "system_prompt": "You are a principal engineer reviewing a pull request...",
  "user_prompt": "",
  "system_tokens": 184,
  "user_tokens": 0
}`;

const CURL_LATEST_SNIPPET = `curl --location 'https://api.promplify.com/prompts/E72BD69E-A116-497F-94C4-7DE6606A77BE' \\
  --header "Authorization: Bearer $PROMPLIFY_API_TOKEN"`;

const CURL_VERSION_SNIPPET = `curl --location 'https://api.promplify.com/prompts/E72BD69E-A116-497F-94C4-7DE6606A77BE?version=2.1.0' \\
  --header "Authorization: Bearer $PROMPLIFY_API_TOKEN"`;

const ERROR_CODES = [
  { status: "400 Bad Request", meaning: "Prompt ID is missing or malformed." },
  { status: "401 Unauthorized", meaning: "Authorization header is missing or the API token is invalid." },
  { status: "404 Not Found", meaning: "No prompt or requested version matches the provided identifier." },
  { status: "405 Method Not Allowed", meaning: "Only HTTP GET requests are supported on this endpoint." },
  { status: "500 Internal Server Error", meaning: "An unexpected upstream error occurred while retrieving the prompt." },
];

export default function ApiDocs() {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-950">
      <SEO
        canonicalPath="/api-docs/"
        title="Prompt API Documentation | Promplify"
        description="Integrate Promplify prompts into your applications with API token authentication, version-aware prompt retrieval, and secure prompt workflows."
        keywords="Promplify API, prompt API, prompt management API, prompt versioning, AI prompt integration"
      />
      <Navigation />

      <main className="flex-1">
        <section className="border-b border-zinc-200 bg-[#FAFAFB] py-10 sm:py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-7">
            <div className="mb-5">
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink asChild>
                      <Link to="/" className="text-zinc-500 hover:text-zinc-950 transition-colors text-sm">
                        Home
                      </Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbItem>
                    <ChevronRight className="h-4 w-4 text-zinc-400" />
                  </BreadcrumbItem>
                  <BreadcrumbItem>
                    <BreadcrumbPage className="text-zinc-950 font-medium text-sm">API Documentation</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>

            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 mb-4 px-2.5 py-1 rounded-md bg-[#F5F3FF] text-[#4C1D95] text-xs font-medium border border-[#DDD6FE]">
                <span>REST API &middot; Version-Pinned Retrieval</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-950 mb-3">Prompt API Documentation</h1>
              <p className="text-base sm:text-lg text-zinc-600 leading-relaxed">
                Fetch versioned prompts over HTTPS JSON endpoints so application code stays decoupled from prompt iteration.
              </p>
            </div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-7 py-10 sm:py-12 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Overview */}
            <section className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-8 flex flex-col">
              <h2 className="text-xl font-semibold text-zinc-950 mb-2">Overview</h2>
              <p className="text-sm sm:text-base text-zinc-600 leading-relaxed mb-4">
                The Promplify REST API lets your services retrieve stored prompts by UUID and optional semantic version. Update prompt wording in your workspace
                and pin production callers to a specific release without redeploying application code.
              </p>
              <dl className="mt-auto grid grid-cols-2 gap-3 rounded-lg border border-zinc-200 bg-[#FAFAFB] p-4 text-xs">
                <div>
                  <dt className="font-medium uppercase tracking-wider text-zinc-500">Base URL</dt>
                  <dd className="mt-1 font-mono text-zinc-900">https://api.promplify.com</dd>
                </div>
                <div>
                  <dt className="font-medium uppercase tracking-wider text-zinc-500">Response Format</dt>
                  <dd className="mt-1 font-mono text-zinc-900">application/json (UTF-8)</dd>
                </div>
              </dl>
            </section>

            {/* Authentication */}
            <section className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-8 flex flex-col">
              <h2 className="text-xl font-semibold text-zinc-950 mb-2">Authentication</h2>
              <p className="text-sm sm:text-base text-zinc-600 mb-4 leading-relaxed">
                Every request requires a personal Bearer token in the <code className="font-mono text-xs bg-zinc-100 px-1.5 py-0.5 rounded">Authorization</code>{" "}
                header. Create or revoke tokens anytime in{" "}
                <Link to="/settings" className="text-[#2C106A] hover:underline font-medium">
                  Settings
                </Link>
                .
              </p>
              <div className="mt-auto bg-[#0F1117] border border-zinc-800 rounded-lg overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800 text-xs font-mono text-zinc-400">
                  <span>HTTP Header</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCopy("auth-header", AUTH_HEADER_SNIPPET)}
                    className="h-7 px-2 text-zinc-300 hover:text-white hover:bg-white/10"
                  >
                    {copiedId === "auth-header" ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                    {copiedId === "auth-header" ? "Copied" : "Copy"}
                  </Button>
                </div>
                <pre className="p-4 font-mono text-xs sm:text-sm text-zinc-200 overflow-x-auto">
                  <span className="text-violet-400">Authorization:</span> Bearer $PROMPLIFY_API_TOKEN
                </pre>
              </div>
            </section>
          </div>

          {/* Get Prompt Endpoint */}
          <section className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-zinc-950 mb-1">Get Prompt</h2>
              <p className="text-sm text-zinc-600">Retrieve the latest prompt revision or pin a specific version string.</p>
            </div>

            <div className="bg-[#0F1117] border border-zinc-800 rounded-lg overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800 text-xs font-mono text-zinc-400">
                <span>Endpoint</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleCopy("endpoint", ENDPOINT_SNIPPET)}
                  className="h-7 px-2 text-zinc-300 hover:text-white hover:bg-white/10"
                >
                  {copiedId === "endpoint" ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                  {copiedId === "endpoint" ? "Copied" : "Copy"}
                </Button>
              </div>
              <pre className="p-4 font-mono text-xs sm:text-sm text-zinc-200 overflow-x-auto">
                <span className="text-emerald-400">GET</span> https://api.promplify.com/prompts/<span className="text-amber-300">{`{promptId}`}</span>
                ?version=<span className="text-amber-300">{`{version}`}</span>
              </pre>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="rounded-lg border border-zinc-200 bg-[#FAFAFB] p-4">
                <h3 className="text-sm font-semibold text-zinc-950 mb-2">Path &amp; Query Parameters</h3>
                <ul className="space-y-2 text-xs sm:text-sm text-zinc-600">
                  <li>
                    <code className="font-mono text-zinc-900">promptId</code> (required) &mdash; UUID of the prompt.
                  </li>
                  <li>
                    <code className="font-mono text-zinc-900">version</code> (optional) &mdash; Semantic version such as{" "}
                    <code className="font-mono text-zinc-900">1.0.0</code>. Defaults to the latest version.
                  </li>
                </ul>
              </div>

              <div className="rounded-lg border border-zinc-200 bg-[#FAFAFB] p-4">
                <h3 className="text-sm font-semibold text-zinc-950 mb-2">Required Headers</h3>
                <ul className="space-y-2 text-xs sm:text-sm text-zinc-600">
                  <li>
                    <code className="font-mono text-zinc-900">Authorization</code> &mdash;{" "}
                    <code className="font-mono text-zinc-700">Bearer $PROMPLIFY_API_TOKEN</code>
                  </li>
                </ul>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-zinc-950 mb-2.5">Response Payload (200 OK)</h3>
              <div className="bg-[#0F1117] border border-zinc-800 rounded-lg overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800 text-xs font-mono text-zinc-400">
                  <span>application/json</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCopy("response-json", RESPONSE_JSON_SNIPPET)}
                    className="h-7 px-2 text-zinc-300 hover:text-white hover:bg-white/10"
                  >
                    {copiedId === "response-json" ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                    {copiedId === "response-json" ? "Copied" : "Copy"}
                  </Button>
                </div>
                <pre className="p-4 font-mono text-xs sm:text-sm text-zinc-200 overflow-x-auto leading-relaxed">{RESPONSE_JSON_SNIPPET}</pre>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-zinc-950">cURL Examples</h3>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-[#0F1117] border border-zinc-800 rounded-lg overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800 text-xs font-mono text-zinc-400">
                    <span>Get latest version</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopy("curl-latest", CURL_LATEST_SNIPPET)}
                      className="h-7 px-2 text-zinc-300 hover:text-white hover:bg-white/10"
                    >
                      {copiedId === "curl-latest" ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                      {copiedId === "curl-latest" ? "Copied" : "Copy"}
                    </Button>
                  </div>
                  <pre className="p-4 font-mono text-xs sm:text-sm text-zinc-200 overflow-x-auto leading-relaxed">{CURL_LATEST_SNIPPET}</pre>
                </div>

                <div className="bg-[#0F1117] border border-zinc-800 rounded-lg overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800 text-xs font-mono text-zinc-400">
                    <span>Get specific version</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopy("curl-version", CURL_VERSION_SNIPPET)}
                      className="h-7 px-2 text-zinc-300 hover:text-white hover:bg-white/10"
                    >
                      {copiedId === "curl-version" ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                      {copiedId === "curl-version" ? "Copied" : "Copy"}
                    </Button>
                  </div>
                  <pre className="p-4 font-mono text-xs sm:text-sm text-zinc-200 overflow-x-auto leading-relaxed">{CURL_VERSION_SNIPPET}</pre>
                </div>
              </div>
            </div>
          </section>

          {/* Status Code Table */}
          <section className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-zinc-950 mb-4">Error Responses</h2>
            <div className="overflow-x-auto rounded-lg border border-zinc-200">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#FAFAFB] border-b border-zinc-200 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    <th className="py-3 px-4">Status Code</th>
                    <th className="py-3 px-4">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 bg-white">
                  {ERROR_CODES.map((row) => (
                    <tr key={row.status}>
                      <td className="py-3 px-4 font-mono text-xs sm:text-sm font-medium text-zinc-950 whitespace-nowrap">{row.status}</td>
                      <td className="py-3 px-4 text-zinc-600 text-xs sm:text-sm">{row.meaning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
