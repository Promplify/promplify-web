import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const distDir = path.resolve("dist");
const sourceHtmlPath = path.join(distDir, "index.html");

const defaultImage = "https://promplify.com/og-promplify.png";

const publisher = {
  "@type": "Organization",
  name: "Promplify",
  url: "https://promplify.com/",
  logo: defaultImage,
};

const categoryDefinitions = [
  {
    slug: "coding",
    label: "Coding",
    description: "Structured AI prompt templates for code review, debugging, refactoring, architecture design, and automated testing.",
    keywords: "coding prompt templates, AI code review prompts, software engineering prompts, ChatGPT coding prompts, Claude coding prompts",
    highlights: [
      "Code review, pull request feedback, and security audit system prompts with structured checklists.",
      "Debugging, refactoring, test generation, and API architecture templates ready for ChatGPT, Claude, and Gemini.",
    ],
  },
  {
    slug: "writing",
    label: "Writing",
    description: "Editorial and technical writing prompt templates for documentation, copy editing, content outlines, and clear communication.",
    keywords: "writing prompt templates, technical writing prompts, editorial AI prompts, copyediting prompts, ChatGPT writing templates",
    highlights: [
      "Technical documentation, release note drafting, and clarity-focused copy editing templates.",
      "Structured tone, audience, and style-guide variables for repeatable editorial workflows.",
    ],
  },
  {
    slug: "marketing",
    label: "Marketing",
    description: "Growth and marketing AI prompt templates for positioning, landing page copy, SEO briefs, campaign messaging, and launch plans.",
    keywords: "marketing prompt templates, SEO prompt templates, growth marketing AI prompts, product messaging prompts",
    highlights: [
      "Product positioning, landing page messaging, and SEO content brief prompt templates.",
      "Campaign planning, customer persona research, and lifecycle email frameworks.",
    ],
  },
  {
    slug: "research",
    label: "Research",
    description: "Deep research and synthesis prompt templates for literature review, competitive analysis, structured briefings, and verification.",
    keywords: "research prompt templates, synthesis AI prompts, competitive analysis prompts, literature review prompts",
    highlights: [
      "Evidence-first synthesis, competitive benchmarking, and source comparison templates.",
      "Executive briefing and structured takeaway extraction prompts for long documents.",
    ],
  },
  {
    slug: "data-sql",
    label: "Data & SQL",
    description: "SQL query generation, schema design, data modeling, KPI analysis, and structured extraction prompt templates.",
    keywords: "SQL prompt templates, data analysis AI prompts, database schema prompts, analytics prompt engineering",
    highlights: [
      "PostgreSQL and analytical SQL query drafting, optimization, and schema review templates.",
      "KPI breakdown, anomaly investigation, and structured JSON/CSV extraction prompts.",
    ],
  },
  {
    slug: "product",
    label: "Product",
    description: "Product management prompt templates for PRDs, user interview synthesis, roadmap prioritization, and release specs.",
    keywords: "product management prompt templates, PRD AI prompts, user research prompts, product spec templates",
    highlights: [
      "PRD drafting, feature scoping, acceptance criteria, and stakeholder alignment templates.",
      "User feedback synthesis, onboarding flow audits, and experiment hypothesis framing.",
    ],
  },
  {
    slug: "support",
    label: "Support",
    description: "Customer support and operations prompt templates for bug triage, help center drafting, escalation summaries, and empathetic replies.",
    keywords: "customer support prompt templates, helpdesk AI prompts, ticket triage prompts, support operations templates",
    highlights: [
      "Bug reproduction triage, customer escalation handoffs, and root-cause summary prompts.",
      "Help center knowledge-base articles and clear, empathetic support response templates.",
    ],
  },
  {
    slug: "workflows",
    label: "Workflows",
    description: "Multi-step AI workflow prompt templates for agentic pipelines, structured JSON outputs, checklists, and repeatable automation.",
    keywords: "AI workflow prompt templates, structured output prompts, automation prompt templates, multi-step prompt chains",
    highlights: [
      "Deterministic JSON schema extraction, classification, and multi-stage agentic workflow prompts.",
      "Reusable variable-driven templates ready to call via the Promplify REST API.",
    ],
  },
];

const categoryRoutes = categoryDefinitions.map((category) => {
  const urlPath = `/templates/${category.slug}/`;
  const canonicalUrl = `https://promplify.com${urlPath}`;

  return {
    outputPath: `templates/${category.slug}`,
    urlPath,
    preloadChunkPrefix: "Templates-",
    title: `${category.label} AI Prompt Templates | Promplify`,
    heading: `${category.label} Prompt Templates`,
    description: category.description,
    keywords: category.keywords,
    structuredData: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          name: `${category.label} Prompt Templates`,
          url: canonicalUrl,
          description: category.description,
          isPartOf: {
            "@type": "WebSite",
            name: "Promplify",
            url: "https://promplify.com/",
          },
          publisher,
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: "https://promplify.com/",
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Templates",
              item: "https://promplify.com/templates/",
            },
            {
              "@type": "ListItem",
              position: 3,
              name: category.label,
              item: canonicalUrl,
            },
          ],
        },
      ],
    },
    sections: [
      {
        title: `Curated ${category.label} prompt templates`,
        items: category.highlights,
      },
      {
        title: "Explore more template categories",
        items: categoryDefinitions.map((item) => `${item.label} AI Prompt Templates (/templates/${item.slug}/)`),
      },
    ],
  };
});

const routes = [
  ...categoryRoutes,
  {
    outputPath: "auth",
    urlPath: "/auth/",
    title: "Sign In | Promplify",
    heading: "Sign in to Promplify",
    description: "Sign in or create an account to continue managing your AI prompts with Promplify.",
    keywords: "Promplify sign in, prompt management account",
    robots: "noindex, nofollow",
  },
  {
    outputPath: "auth/callback",
    urlPath: "/auth/callback/",
    title: "Complete Sign In | Promplify",
    heading: "Complete your Promplify sign-in",
    description: "Complete your Promplify sign-in and continue to your prompt workspace.",
    keywords: "Promplify authentication callback",
    robots: "noindex, nofollow",
  },
  {
    outputPath: "templates",
    urlPath: "/templates/",
    preloadChunkPrefix: "Templates-",
    title: "AI Prompt Templates & Reusable Prompt Library | Promplify",
    heading: "Reusable AI prompt templates",
    description:
      "Browse reusable AI prompt templates for ChatGPT, Claude, and Gemini. Find coding, writing, marketing, and research prompts to save into your prompt library.",
    keywords:
      "AI prompt templates, prompt library, ChatGPT prompt templates, Claude prompt templates, reusable prompts, prompt engineering templates, workflow prompts",
    structuredData: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          name: "AI Prompt Templates & Reusable Prompt Library",
          url: "https://promplify.com/templates/",
          description:
            "Browse reusable AI prompt templates for ChatGPT, Claude, and Gemini. Find coding, writing, marketing, and research prompts to save into your prompt library.",
          isPartOf: {
            "@type": "WebSite",
            name: "Promplify",
            url: "https://promplify.com/",
          },
          publisher,
          mainEntity: {
            "@type": "ItemList",
            name: "AI Prompt Template Categories",
            numberOfItems: 6,
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "ChatGPT Prompt Templates",
                description: "Structured system prompts and role templates designed for reliable ChatGPT conversations and task automation.",
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Claude Prompt Templates",
                description: "Long-context reasoning, document analysis, and structured output prompt templates for Claude models.",
              },
              {
                "@type": "ListItem",
                position: 3,
                name: "Coding & Software Engineering Prompt Templates",
                description: "Code review, debugging, refactoring, test generation, and architecture documentation prompt templates.",
              },
              {
                "@type": "ListItem",
                position: 4,
                name: "Writing & Editorial Prompt Templates",
                description: "Technical writing, copy editing, content outlines, and localization templates for consistent tone.",
              },
              {
                "@type": "ListItem",
                position: 5,
                name: "Marketing & Growth Prompt Templates",
                description: "Campaign briefs, landing page messaging, SEO content briefs, and audience research prompt templates.",
              },
              {
                "@type": "ListItem",
                position: 6,
                name: "Workflow & Research Prompt Templates",
                description: "Repeatable research synthesis, executive summary, and structured data extraction prompt workflows.",
              },
            ],
          },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: "https://promplify.com/",
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "AI Prompt Templates",
              item: "https://promplify.com/templates/",
            },
          ],
        },
      ],
    },
    sections: [
      {
        title: "Curated AI prompt templates for repeatable workflows",
        items: [
          "Search structured AI prompt templates built for ChatGPT, Claude, Gemini, and OpenAI-compatible API pipelines.",
          "Inspect system prompt structure and estimated token budgets before saving any template into your personal prompt library.",
          "Customize variables, track prompt versions, and organize reusable prompt workflows for engineering, writing, marketing, and research teams.",
        ],
      },
      {
        title: "Popular prompt library categories",
        items: [
          "Coding and software engineering templates for code reviews, debugging, API design, and automated test generation.",
          "Writing, editing, and marketing templates for product messaging, technical documentation, SEO briefs, and localization.",
          "Research synthesis, data extraction, and workflow automation templates for repeatable structured outputs.",
        ],
      },
    ],
  },
  {
    outputPath: "discover",
    urlPath: "/discover/",
    preloadChunkPrefix: "Discover-",
    title: "Community Prompts & Shared AI Prompts | Promplify",
    heading: "Discover shared AI prompts",
    description:
      "Discover community prompts, browse shared AI prompt examples, and save useful prompts into your own prompt library for repeatable AI workflows.",
    keywords: "community prompts, shared prompts, AI prompt library, shared AI prompts, ChatGPT prompts, Claude prompts, prompt discovery",
    structuredData: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          name: "Community Prompts & Shared AI Prompt Library",
          url: "https://promplify.com/discover/",
          description:
            "Discover community prompts, browse shared AI prompt examples, and save useful prompts into your own prompt library for repeatable AI workflows.",
          isPartOf: {
            "@type": "WebSite",
            name: "Promplify",
            url: "https://promplify.com/",
          },
          publisher,
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: "https://promplify.com/",
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Community Prompt Library",
              item: "https://promplify.com/discover/",
            },
          ],
        },
      ],
    },
    sections: [
      {
        title: "Explore community-tested prompts",
        items: [
          "Browse publicly shared AI prompts created by engineers, writers, researchers, and product teams.",
          "Filter community prompts by category, tags, and practical use cases to find working examples faster.",
          "Inspect prompt structure, variables, and formatting patterns before saving them into your own library.",
        ],
      },
      {
        title: "Turn shared examples into reusable workflows",
        items: [
          "Copy or fork community prompts into your Promplify workspace to adapt instructions for your own tasks.",
          "Track revisions as you refine prompts across ChatGPT, Claude, and other large language models.",
          "Publish your own best-performing prompts to share repeatable patterns with the broader community.",
        ],
      },
    ],
  },
  {
    outputPath: "api-docs",
    urlPath: "/api-docs/",
    preloadChunkPrefix: "ApiDocs-",
    title: "Prompt API Documentation | Promplify",
    heading: "Promplify API documentation",
    description:
      "Integrate Promplify prompts into your applications with API token authentication, version-aware prompt retrieval, and secure prompt workflows.",
    keywords: "Promplify API, prompt API, prompt management API, prompt versioning, AI prompt integration",
    structuredData: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebPage",
          name: "Promplify Prompt API Documentation",
          url: "https://promplify.com/api-docs/",
          description:
            "Integrate Promplify prompts into your applications with API token authentication, version-aware prompt retrieval, and secure prompt workflows.",
          publisher,
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: "https://promplify.com/",
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Prompt API Documentation",
              item: "https://promplify.com/api-docs/",
            },
          ],
        },
      ],
    },
    sections: [
      {
        title: "Authentication and access control",
        items: [
          "Generate personal API tokens from your Promplify account settings and pass them in the Authorization header.",
          "Keep prompt definitions decoupled from application deployments so teams can iterate safely without redeploying code.",
          "Revoke or rotate API tokens at any time to maintain least-privilege access across staging and production services.",
        ],
      },
      {
        title: "Version-aware prompt retrieval",
        items: [
          "Fetch prompts by identifier and version over HTTPS JSON endpoints for deterministic production behavior.",
          "Pin critical workflows to a verified prompt version while testing newer revisions in development environments.",
          "Integrate retrieved prompt templates directly with OpenAI, Anthropic, or custom LLM orchestration pipelines.",
        ],
      },
    ],
  },
  {
    outputPath: "about",
    urlPath: "/about/",
    title: "About | Promplify",
    heading: "About Promplify",
    description: "Learn about Promplify's MIT open-source prompt workspace, self-hosting philosophy, and the GuGuData, LLC team operating promplify.com.",
    keywords: "About Promplify, open source prompt manager, MIT license, GuGuData LLC",
    structuredData: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebPage",
          name: "About Promplify",
          url: "https://promplify.com/about/",
          description: "Learn about Promplify's MIT open-source prompt workspace, self-hosting philosophy, and the GuGuData, LLC team operating promplify.com.",
          publisher,
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: "https://promplify.com/",
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "About",
              item: "https://promplify.com/about/",
            },
          ],
        },
      ],
    },
    sections: [
      {
        title: "Open-source prompt engineering workspace",
        items: [
          "Promplify is open source under the MIT License so individuals and teams can inspect, modify, and self-host their prompt library.",
          "Keep full JSON ownership and commercial rights over every prompt, variable template, and revision snapshot you author.",
          "Maintained by GuGuData, LLC (1111B S Governors Ave STE 3590, Dover, DE 19904, United States).",
        ],
      },
    ],
  },
  {
    outputPath: "changelog",
    urlPath: "/changelog/",
    title: "Changelog | Promplify",
    heading: "Promplify changelog",
    description: "Product updates, platform improvements, and release notes for Promplify.",
    keywords: "Promplify changelog, release notes, product updates, prompt management",
    structuredData: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebPage",
          name: "Promplify Changelog",
          url: "https://promplify.com/changelog/",
          description: "Product updates, platform improvements, and release notes for Promplify.",
          publisher,
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: "https://promplify.com/",
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Changelog",
              item: "https://promplify.com/changelog/",
            },
          ],
        },
      ],
    },
    sections: [
      {
        title: "Recent releases",
        items: [
          "Unified Editorial Developer Light design across public templates, community discover, API documentation, and workspace pages.",
          "Updated legal and privacy disclosures for GuGuData, LLC with transparent subprocessor details and self-service data controls.",
        ],
      },
    ],
  },
  {
    outputPath: "privacy",
    urlPath: "/privacy/",
    title: "Privacy Policy | Promplify",
    heading: "Privacy policy and data protection",
    description: "Learn how GuGuData, LLC collects, uses, stores, and protects your data when you use Promplify.",
    keywords: "Promplify privacy policy, GuGuData LLC, data protection, user privacy",
    sections: [
      {
        title: "How Promplify handles your data",
        items: [
          "Explains account information, prompt storage, subprocessors (Supabase, Cloudflare, analytics, Sentry, AI Optimize), and security safeguards.",
          "Describes JSON data export, self-service account deletion in Settings, and one-click broadcast opt-out controls.",
        ],
      },
    ],
  },
  {
    outputPath: "terms",
    urlPath: "/terms/",
    title: "Terms of Service | Promplify",
    heading: "Promplify terms of service",
    description: "Read Promplify's Terms of Service covering full user ownership and commercial rights, MIT open-source licensing, and Delaware governing law.",
    keywords: "Promplify terms of service, user agreement, MIT license, Delaware governing law",
    sections: [
      {
        title: "Key terms covered",
        items: [
          "Users retain 100% ownership and full commercial rights to prompts they create; Promplify source code is licensed under the MIT License.",
          "Covers revocable Discover display permissions, acceptable use standards, and State of Delaware governing law.",
        ],
      },
    ],
  },
  {
    outputPath: "settings",
    urlPath: "/settings/",
    title: "Account Settings | Promplify",
    heading: "Promplify account settings",
    description: "Manage your Promplify account, preferences, and API access.",
    keywords: "Promplify account settings, API access",
    robots: "noindex, follow",
  },
];

const escapeAttribute = (value) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const buildMetaTag = (attribute, name, content) => `<meta ${attribute}="${name}" content="${escapeAttribute(content)}" />`;

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const metaTagPattern = (attribute, name) => new RegExp(`<meta\\s+${attribute}="${escapeRegExp(name)}"\\s+content="[^"]*"\\s*\\/?>`, "s");

const upsertTag = (html, pattern, tag) => {
  if (pattern.test(html)) {
    return html.replace(pattern, tag);
  }

  return html.replace("</head>", `    ${tag}\n  </head>`);
};

const buildPrerenderedMain = (route) => {
  const sectionsHtml = (route.sections || [])
    .map(
      (section) =>
        `        <section>\n          <h2>${escapeAttribute(section.title)}</h2>\n          <ul>\n${section.items
          .map((item) => `            <li>${escapeAttribute(item)}</li>`)
          .join("\n")}\n          </ul>\n        </section>`
    )
    .join("\n");

  const mainStyle =
    "max-width:1280px;min-height:100vh;box-sizing:border-box;margin:0 auto;padding:48px 28px 64px;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.65;background:#ffffff;color:#09090b";

  const contentLines = [
    `        <h1>${escapeAttribute(route.heading)}</h1>`,
    `        <p>${escapeAttribute(route.description)}</p>`,
    sectionsHtml,
    `        <nav aria-label="Primary links">`,
    `          <a href="/">Home</a> · <a href="/templates/">AI Prompt Templates</a> · <a href="/discover/">Discover Community Prompts</a> · <a href="/api-docs/">Prompt API Documentation</a> · <a href="/about/">About</a> · <a href="/changelog/">Changelog</a> · <a href="/privacy/">Privacy Policy</a> · <a href="/terms/">Terms of Service</a>`,
    `        </nav>`,
  ].filter(Boolean);

  const isAuthRoute =
    route.outputPath === "auth" || route.outputPath.startsWith("auth/") || route.outputPath === "dashboard" || route.outputPath === "reset-password";
  const ecosystemBarHtml = isAuthRoute
    ? ""
    : `      <aside aria-label="Ecosystem tools" style="width:100%;min-height:36px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:8px;padding:6px 16px;background:#fafafb;border-bottom:1px solid #e4e4e7;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:13px;color:#52525b;white-space:nowrap;overflow:hidden"><span>More tools:</span> <a href="https://gugudata.io/mcp/?utm_source=promplify.com&amp;utm_medium=referral&amp;utm_campaign=ecosystem_bar&amp;utm_content=gugudata_mcp" target="_blank" rel="noopener" style="color:#18181b;font-weight:500;text-decoration:underline">GuGuData Remote MCP (145+ Live Data APIs)</a> <span aria-hidden="true">&middot;</span> <a href="https://sbompack.com/?utm_source=promplify.com&amp;utm_medium=referral&amp;utm_campaign=ecosystem_bar&amp;utm_content=sbompack" target="_blank" rel="noopener" style="color:#18181b;font-weight:500;text-decoration:underline">SBOMPack (SBOM &amp; License Audits)</a></aside>`;

  return [
    `<div id="root">`,
    ecosystemBarHtml,
    `      <header aria-hidden="true" style="position:sticky;top:0;height:64px;background:rgba(255,255,255,0.92);border-bottom:1px solid #e4e4e7"></header>`,
    `      <main data-seo-prerendered="true" style="${mainStyle}">`,
    ...contentLines,
    `      </main>`,
    `    </div>`,
  ]
    .filter(Boolean)
    .join("\n");
};

const applyRouteMetadata = (html, route, assetFiles = []) => {
  const url = `https://promplify.com${route.urlPath}`;
  let output = html;

  output = upsertTag(output, /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/s, `<link rel="canonical" href="${url}" />`);
  output = upsertTag(output, /<title>.*?<\/title>/s, `<title>${escapeAttribute(route.title)}</title>`);
  output = upsertTag(output, metaTagPattern("name", "description"), buildMetaTag("name", "description", route.description));
  output = upsertTag(output, metaTagPattern("name", "keywords"), buildMetaTag("name", "keywords", route.keywords));
  output = upsertTag(output, metaTagPattern("property", "og:url"), buildMetaTag("property", "og:url", url));
  output = upsertTag(output, metaTagPattern("property", "og:title"), buildMetaTag("property", "og:title", route.title));
  output = upsertTag(output, metaTagPattern("property", "og:description"), buildMetaTag("property", "og:description", route.description));
  output = upsertTag(output, metaTagPattern("property", "og:image"), buildMetaTag("property", "og:image", defaultImage));
  output = upsertTag(output, metaTagPattern("name", "twitter:card"), buildMetaTag("name", "twitter:card", "summary_large_image"));
  output = upsertTag(output, metaTagPattern("name", "twitter:title"), buildMetaTag("name", "twitter:title", route.title));
  output = upsertTag(output, metaTagPattern("name", "twitter:description"), buildMetaTag("name", "twitter:description", route.description));
  output = upsertTag(output, metaTagPattern("name", "twitter:image"), buildMetaTag("name", "twitter:image", defaultImage));

  if (route.robots) {
    output = upsertTag(output, metaTagPattern("name", "robots"), buildMetaTag("name", "robots", route.robots));
  }

  if (route.preloadChunkPrefix) {
    const chunkFile = assetFiles.find((file) => file.startsWith(route.preloadChunkPrefix) && file.endsWith(".js"));
    if (chunkFile) {
      const preloadTag = `<link rel="modulepreload" crossorigin href="/assets/${chunkFile}" />`;
      if (!output.includes(preloadTag)) {
        output = output.replace("</head>", `    ${preloadTag}\n  </head>`);
      }
    }
  }

  if (route.structuredData) {
    const jsonLd = JSON.stringify(route.structuredData, null, 2);
    output = upsertTag(output, /<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">\n${jsonLd}\n    </script>`);
  }

  output = output.replace(
    /<noscript>[\s\S]*?<\/noscript>/,
    `<noscript><main><h1>${escapeAttribute(route.heading)}</h1><p>${escapeAttribute(route.description)}</p></main></noscript>`
  );

  output = output.replace(/<div id="root">[\s\S]*?<\/div>/, buildPrerenderedMain(route));

  return output;
};

const main = async () => {
  const [sourceHtml, assetFiles] = await Promise.all([readFile(sourceHtmlPath, "utf8"), readdir(path.join(distDir, "assets")).catch(() => [])]);

  await Promise.all(
    routes.map(async (route) => {
      const routeDir = path.join(distDir, route.outputPath);
      await mkdir(routeDir, { recursive: true });
      await writeFile(path.join(routeDir, "index.html"), applyRouteMetadata(sourceHtml, route, assetFiles), "utf8");
    })
  );
};

await main();
