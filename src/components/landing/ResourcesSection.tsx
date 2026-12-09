import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

const curlCommand = `curl --location 'https://api.promplify.com/prompts/e72bd69e...?version=1.4.0' \\
  --header 'Authorization: Bearer <token>'`;

export const ResourcesSection = () => {
  const [copied, setCopied] = useState(false);

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(curlCommand);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="border-b border-[#E4E4E7] bg-white py-16" aria-labelledby="api-integration-heading">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-6 px-4 sm:px-7 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col rounded-xl border border-[#E4E4E7] bg-white p-6">
          <span className="mb-3.5 self-start rounded-[5px] bg-[#F5F3FF] px-2 py-0.5 text-xs font-medium text-[#4C1D95]">For developers</span>
          <h2 id="api-integration-heading" className="text-2xl leading-[1.25] font-semibold tracking-[-0.025em] text-[#09090B]">
            Fetch pinned prompt versions via API
          </h2>
          <p className="mt-2 mb-6 max-w-[720px] text-[15px] leading-relaxed text-[#52525B]">
            Create a scoped token in Settings, edit prompts in the workspace, and pin production services to tested revisions without redeploying code.
          </p>
          <div className="mt-auto flex flex-wrap gap-3">
            <Link
              to="/api-docs/"
              className="inline-flex h-9 items-center justify-center rounded-lg bg-[#2C106A] px-3.5 text-sm font-medium whitespace-nowrap text-white transition-colors hover:bg-[#1E0B4B]"
            >
              Read API Docs
            </Link>
            <a
              href="https://github.com/Promplify/promplify-web#readme"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white px-3.5 text-sm font-medium whitespace-nowrap text-[#09090B] transition-colors hover:border-[#D4D4D8] hover:bg-[#FAFAFB]"
            >
              Self-host on Supabase
            </a>
          </div>
        </div>

        <div className="flex min-w-0 flex-col rounded-xl border border-[#27272A] bg-[#0F1117] p-6 text-[#F4F4F5]">
          <div className="flex items-center justify-between gap-3">
            <span className="truncate font-mono text-xs text-[#A1A1AA]">GET /prompts/&#123;promptId&#125;?version=1.4.0</span>
            <div className="flex shrink-0 items-center gap-2.5">
              <span className="font-mono text-[11px] text-[#86EFAC]">200 OK</span>
              <button
                type="button"
                onClick={handleCopySnippet}
                className="inline-flex items-center gap-1 rounded border border-[#27272A] bg-white/5 px-2 py-1 font-mono text-[11px] text-[#D4D4D8] transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Copy cURL example"
              >
                {copied ? <Check className="h-3 w-3 text-[#86EFAC]" aria-hidden="true" /> : <Copy className="h-3 w-3" aria-hidden="true" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>

          <pre className="mt-3.5 max-w-full overflow-x-auto font-mono text-[12.5px] leading-[1.65] text-[#D4D4D8]">
            <code>
              <span className="text-[#71717A]"># Retrieve a pinned prompt version</span>
              {"\n"}
              {"curl --location "}
              <span className="text-[#86EFAC]">&apos;https://api.promplify.com/prompts/e72bd69e...?version=1.4.0&apos;</span>
              {" \\\n  --header "}
              <span className="text-[#86EFAC]">&apos;Authorization: Bearer &lt;token&gt;&apos;</span>
              {"\n\n"}
              {"{\n  "}
              <span className="text-[#A78BFA]">&quot;title&quot;</span>
              {": "}
              <span className="text-[#86EFAC]">&quot;PR Architecture Reviewer&quot;</span>
              {",\n  "}
              <span className="text-[#A78BFA]">&quot;version&quot;</span>
              {": "}
              <span className="text-[#86EFAC]">&quot;1.4.0&quot;</span>
              {",\n  "}
              <span className="text-[#A78BFA]">&quot;system_prompt&quot;</span>
              {": "}
              <span className="text-[#86EFAC]">&quot;You are a principal &#123;&#123;language&#125;&#125; engineer...&quot;</span>
              {",\n  "}
              <span className="text-[#A78BFA]">&quot;token_count&quot;</span>
              {": 184\n}"}
            </code>
          </pre>
        </div>
      </div>
    </section>
  );
};
