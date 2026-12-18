export interface EdgeAssetsFetcher {
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
}

export interface EdgeEnv {
  ASSETS?: EdgeAssetsFetcher;
  SUPABASE_URL?: string;
  VITE_SUPABASE_URL?: string;
  SUPABASE_PUBLISHABLE_KEY?: string;
  SUPABASE_ANON_KEY?: string;
  VITE_SUPABASE_PUBLISHABLE_KEY?: string;
  VITE_SUPABASE_ANON_KEY?: string;
}

export interface EdgeExecutionContext {
  request: Request;
  env: EdgeEnv;
  next: () => Promise<Response>;
  waitUntil?: (promise: Promise<unknown>) => void;
}

export interface SupabaseConfig {
  url: string;
  key: string;
}

export interface CanonicalCategory {
  slug: string;
  name: string;
  label: string;
  heading: string;
  seoTitle: string;
  description: string;
  keywords: string;
}

export interface PromptTemplateRecord {
  id: number;
  slug?: string | null;
  title: string;
  description?: string | null;
  system_prompt: string;
  user_prompt?: string | null;
  category?: string | null;
  tags?: string[] | null;
  use_cases?: string[] | null;
  is_featured?: boolean | null;
  is_listed?: boolean | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface DiscoverPromptRecord {
  id: string;
  likes_count?: number | null;
  created_at?: string | null;
  prompt?:
    | {
        title?: string | null;
        description?: string | null;
        system_prompt?: string | null;
      }
    | Array<{
        title?: string | null;
        description?: string | null;
        system_prompt?: string | null;
      }>
    | null;
}

interface CloudflareCacheStorage {
  default?: Cache;
}

export const SITE_ORIGIN = "https://promplify.com";
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/og-promplify.png`;
export const SUPABASE_TIMEOUT_MS = 2500;
export const PUBLIC_CACHE_CONTROL = "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400";
export const NOINDEX_ROBOTS = "noindex, nofollow";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NUMERIC_ID_REGEX = /^\d+$/;

const PUBLISHER_ORG = {
  "@type": "Organization",
  name: "Promplify",
  url: `${SITE_ORIGIN}/`,
  logo: DEFAULT_OG_IMAGE,
};

export const CANONICAL_CATEGORIES: readonly CanonicalCategory[] = [
  {
    slug: "coding",
    name: "Coding",
    label: "Coding",
    heading: "Coding Prompt Templates",
    seoTitle: "Coding AI Prompt Templates | Promplify",
    description: "Structured AI prompt templates for code review, debugging, refactoring, architecture design, and automated testing.",
    keywords: "coding prompt templates, AI code review prompts, software engineering prompts, ChatGPT coding prompts, Claude coding prompts",
  },
  {
    slug: "writing",
    name: "Writing",
    label: "Writing",
    heading: "Writing Prompt Templates",
    seoTitle: "Writing AI Prompt Templates | Promplify",
    description: "Editorial and technical writing prompt templates for documentation, copy editing, content outlines, and clear communication.",
    keywords: "writing prompt templates, technical writing prompts, editorial AI prompts, copyediting prompts, ChatGPT writing templates",
  },
  {
    slug: "marketing",
    name: "Marketing",
    label: "Marketing",
    heading: "Marketing Prompt Templates",
    seoTitle: "Marketing AI Prompt Templates | Promplify",
    description: "Growth and marketing AI prompt templates for positioning, landing page copy, SEO briefs, campaign messaging, and launch plans.",
    keywords: "marketing prompt templates, SEO prompt templates, growth marketing AI prompts, product messaging prompts",
  },
  {
    slug: "research",
    name: "Research",
    label: "Research",
    heading: "Research Prompt Templates",
    seoTitle: "Research AI Prompt Templates | Promplify",
    description: "Deep research and synthesis prompt templates for literature review, competitive analysis, structured briefings, and verification.",
    keywords: "research prompt templates, synthesis AI prompts, competitive analysis prompts, literature review prompts",
  },
  {
    slug: "data-sql",
    name: "Data & SQL",
    label: "Data & SQL",
    heading: "Data & SQL Prompt Templates",
    seoTitle: "Data & SQL AI Prompt Templates | Promplify",
    description: "SQL query generation, schema design, data modeling, KPI analysis, and structured extraction prompt templates.",
    keywords: "SQL prompt templates, data analysis AI prompts, database schema prompts, analytics prompt engineering",
  },
  {
    slug: "product",
    name: "Product",
    label: "Product",
    heading: "Product Prompt Templates",
    seoTitle: "Product AI Prompt Templates | Promplify",
    description: "Product management prompt templates for PRDs, user interview synthesis, roadmap prioritization, and release specs.",
    keywords: "product management prompt templates, PRD AI prompts, user research prompts, product spec templates",
  },
  {
    slug: "support",
    name: "Support",
    label: "Support",
    heading: "Support Prompt Templates",
    seoTitle: "Support AI Prompt Templates | Promplify",
    description: "Customer support and operations prompt templates for bug triage, help center drafting, escalation summaries, and empathetic replies.",
    keywords: "customer support prompt templates, helpdesk AI prompts, ticket triage prompts, support operations templates",
  },
  {
    slug: "workflows",
    name: "Workflows",
    label: "Workflows",
    heading: "Workflows Prompt Templates",
    seoTitle: "Workflows AI Prompt Templates | Promplify",
    description: "Multi-step AI workflow prompt templates for agentic pipelines, structured JSON outputs, checklists, and repeatable automation.",
    keywords: "AI workflow prompt templates, structured output prompts, automation prompt templates, multi-step prompt chains",
  },
] as const;

const CATEGORY_BY_SLUG = new Map(CANONICAL_CATEGORIES.map((category) => [category.slug, category]));
const CATEGORY_BY_NAME = new Map(CANONICAL_CATEGORIES.map((category) => [category.name.toLowerCase(), category]));

export const getCategoryBySlug = (slug: string | null | undefined): CanonicalCategory | null => {
  if (!slug) return null;
  return CATEGORY_BY_SLUG.get(slug.trim().toLowerCase()) ?? null;
};

export const getCategoryByName = (name: string | null | undefined): CanonicalCategory | null => {
  if (!name) return null;
  return CATEGORY_BY_NAME.get(name.trim().toLowerCase()) ?? null;
};

export const isNumericTemplateId = (value: string): boolean => NUMERIC_ID_REGEX.test(value);

export const isValidUuid = (value: string): boolean => UUID_REGEX.test(value);

export const resolveSupabaseConfig = (env?: EdgeEnv): SupabaseConfig | null => {
  if (!env) return null;

  const url = (env.SUPABASE_URL || env.VITE_SUPABASE_URL || "").trim().replace(/\/+$/, "");
  const key = (env.SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY || "").trim();

  if (!url || !key) {
    return null;
  }

  return { url, key };
};

export const buildSupabaseHeaders = (apiKey: string): Record<string, string> => {
  const headers: Record<string, string> = {
    Accept: "application/json",
    apikey: apiKey,
  };

  if (!apiKey.startsWith("sb_publishable_") && !apiKey.startsWith("sb_secret_")) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  return headers;
};

export const fetchSupabaseRest = async <T>(config: SupabaseConfig, pathWithQuery: string): Promise<{ ok: boolean; data: T | null }> => {
  const controller = typeof AbortSignal.timeout === "function" ? null : new AbortController();
  const timer = controller ? setTimeout(() => controller.abort(), SUPABASE_TIMEOUT_MS) : null;

  try {
    const signal = controller ? controller.signal : AbortSignal.timeout(SUPABASE_TIMEOUT_MS);
    const response = await fetch(`${config.url}${pathWithQuery}`, {
      method: "GET",
      headers: buildSupabaseHeaders(config.key),
      signal,
    });

    if (!response.ok) {
      return { ok: false, data: null };
    }

    const data = (await response.json()) as T;
    return { ok: true, data };
  } catch {
    return { ok: false, data: null };
  } finally {
    if (timer !== null) {
      clearTimeout(timer);
    }
  }
};

export const getEdgeCache = (): Cache | null => {
  if (typeof caches === "undefined") {
    return null;
  }
  const cacheStorage = caches as unknown as CloudflareCacheStorage;
  if (!("default" in cacheStorage) || !cacheStorage.default) {
    return null;
  }
  return cacheStorage.default;
};

export const buildEdgeCacheKey = (url: URL): Request => {
  const normalized = new URL(url.pathname, url.origin);
  return new Request(normalized.toString(), { method: "GET" });
};

export const matchEdgeCache = async (request: Request, url: URL): Promise<Response | null> => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return null;
  }
  const cache = getEdgeCache();
  if (!cache) return null;

  try {
    const cached = await cache.match(buildEdgeCacheKey(url));
    if (!cached) return null;
    if (request.method === "HEAD") {
      return new Response(null, { status: cached.status, headers: cached.headers });
    }
    return cached;
  } catch {
    return null;
  }
};

export const putEdgeCache = (context: EdgeExecutionContext, url: URL, response: Response): void => {
  if (context.request.method !== "GET" || response.status !== 200) {
    return;
  }
  const cache = getEdgeCache();
  if (!cache) return;

  const putPromise = cache.put(buildEdgeCacheKey(url), response.clone()).catch(() => undefined);
  if (typeof context.waitUntil === "function") {
    context.waitUntil(putPromise);
  }
};

export const escapeHtml = (value: string): string =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");

export const truncateText = (value: string, maxLength = 160): string => {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) {
    return normalized;
  }
  return `${normalized.slice(0, maxLength - 3).trimEnd()}...`;
};

const serializeJsonLd = (data: unknown): string =>
  JSON.stringify(data, null, 2).replaceAll("<", "\\u003c").replaceAll(">", "\\u003e").replaceAll("&", "\\u0026");

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const metaTagPattern = (attribute: "name" | "property", name: string): RegExp =>
  new RegExp(`<meta\\s+(?:[^>"']|"[^"]*"|'[^']*')*?\\b${escapeRegExp(attribute)}=["']${escapeRegExp(name)}["'](?:[^>"']|"[^"]*"|'[^']*')*?>`, "i");

const canonicalTagPattern = /<link\s+(?:[^>"']|"[^"]*"|'[^']*')*?\brel=["']canonical["'](?:[^>"']|"[^"]*"|'[^']*')*?>/i;

const isWhitespaceChar = (ch: string): boolean => ch === " " || ch === "\t" || ch === "\n" || ch === "\r" || ch === "\f";

const isJsonLdOpeningTag = (openTag: string): boolean => {
  const normalized = openTag.toLowerCase();
  let compact = "";
  for (let i = 0; i < normalized.length; i += 1) {
    const ch = normalized[i];
    if (!isWhitespaceChar(ch)) {
      compact += ch;
    }
  }
  return compact.includes('type="application/ld+json"') || compact.includes("type='application/ld+json'");
};

const findClosingScriptEnd = (html: string, searchFrom: number): number => {
  let cursor = searchFrom;
  while (cursor < html.length) {
    const closeStart = html.indexOf("</", cursor);
    if (closeStart === -1) {
      return -1;
    }
    if (html.slice(closeStart + 2, closeStart + 8).toLowerCase() === "script") {
      const afterClose = html[closeStart + 8] ?? "";
      if (afterClose === ">" || isWhitespaceChar(afterClose)) {
        const closeEnd = html.indexOf(">", closeStart + 8);
        if (closeEnd !== -1) {
          return closeEnd + 1;
        }
      }
    }
    cursor = closeStart + 2;
  }
  return -1;
};

const findHeadCloseIndex = (html: string): number => {
  let cursor = 0;
  while (cursor < html.length) {
    const closeStart = html.indexOf("</", cursor);
    if (closeStart === -1) {
      return -1;
    }
    if (html.slice(closeStart + 2, closeStart + 6).toLowerCase() === "head" && html[closeStart + 6] === ">") {
      return closeStart;
    }
    cursor = closeStart + 2;
  }
  return -1;
};

const stripOrReplaceJsonLd = (html: string, replacementTag: string | null): string => {
  const chunks: string[] = [];
  let cursor = 0;
  let lastCopied = 0;
  let replaced = false;

  while (cursor < html.length) {
    const tagStart = html.indexOf("<", cursor);
    if (tagStart === -1) {
      break;
    }

    const maybeScript = html.slice(tagStart + 1, tagStart + 7).toLowerCase();
    const afterScript = html[tagStart + 7] ?? "";
    if (maybeScript !== "script" || (!isWhitespaceChar(afterScript) && afterScript !== ">")) {
      cursor = tagStart + 1;
      continue;
    }

    const openEnd = html.indexOf(">", tagStart + 7);
    if (openEnd === -1) {
      break;
    }

    const openTag = html.slice(tagStart, openEnd + 1);
    if (!isJsonLdOpeningTag(openTag)) {
      cursor = openEnd + 1;
      continue;
    }

    const blockEnd = findClosingScriptEnd(html, openEnd + 1);
    const removeEnd = blockEnd === -1 ? html.length : blockEnd;

    chunks.push(html.slice(lastCopied, tagStart));
    if (!replaced && replacementTag !== null) {
      chunks.push(replacementTag);
      replaced = true;
    }

    lastCopied = removeEnd;
    cursor = removeEnd;
  }

  if (chunks.length === 0) {
    if (replacementTag === null) {
      return html;
    }
    const headClose = findHeadCloseIndex(html);
    if (headClose === -1) {
      return html;
    }
    return `${html.slice(0, headClose)}    ${replacementTag}\n  ${html.slice(headClose)}`;
  }

  chunks.push(html.slice(lastCopied));
  return chunks.join("");
};

const upsertHeadTag = (html: string, pattern: RegExp, tag: string): string => {
  if (pattern.test(html)) {
    return html.replace(pattern, () => tag);
  }
  if (html.includes("</head>")) {
    return html.replace("</head>", () => `    ${tag}\n  </head>`);
  }
  return html;
};

interface SeoDocumentOptions {
  title: string;
  description: string;
  canonicalUrl: string;
  keywords?: string;
  robots: string;
  ogType?: string;
  imageUrl?: string;
  structuredData?: Record<string, unknown> | null;
  heading: string;
  leadText: string;
  mainBodyHtml: string;
}

const buildPrerenderedRoot = (heading: string, leadText: string, mainBodyHtml: string): string => {
  const mainStyle =
    "max-width:1280px;min-height:100vh;box-sizing:border-box;margin:0 auto;padding:48px 28px 64px;font-family:Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;line-height:1.65;background:#ffffff;color:#09090b";

  return [
    `<div id="root">`,
    `      <header aria-hidden="true" style="position:sticky;top:0;height:64px;background:rgba(255,255,255,0.92);border-bottom:1px solid #e4e4e7"></header>`,
    `      <main data-seo-prerendered="true" style="${mainStyle}">`,
    `        <h1>${escapeHtml(heading)}</h1>`,
    `        <p>${escapeHtml(leadText)}</p>`,
    mainBodyHtml,
    `        <nav aria-label="Primary links">`,
    `          <a href="/">Home</a> · <a href="/templates/">AI Prompt Templates</a> · <a href="/discover/">Discover Community Prompts</a> · <a href="/api-docs/">Prompt API Documentation</a> · <a href="/about/">About</a> · <a href="/changelog/">Changelog</a>`,
    `        </nav>`,
    `      </main>`,
    `    </div>`,
  ]
    .filter(Boolean)
    .join("\n");
};

export const injectSeoIntoShell = (shellHtml: string, options: SeoDocumentOptions): string => {
  const imageUrl = options.imageUrl || DEFAULT_OG_IMAGE;
  const ogType = options.ogType || "website";
  let output = shellHtml;

  output = upsertHeadTag(output, canonicalTagPattern, `<link rel="canonical" href="${escapeHtml(options.canonicalUrl)}" />`);
  output = upsertHeadTag(output, /<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(options.title)}</title>`);
  output = upsertHeadTag(output, metaTagPattern("name", "description"), `<meta name="description" content="${escapeHtml(options.description)}" />`);

  if (options.keywords) {
    output = upsertHeadTag(output, metaTagPattern("name", "keywords"), `<meta name="keywords" content="${escapeHtml(options.keywords)}" />`);
  }

  output = upsertHeadTag(output, metaTagPattern("name", "robots"), `<meta name="robots" content="${escapeHtml(options.robots)}" />`);
  output = upsertHeadTag(output, metaTagPattern("property", "og:type"), `<meta property="og:type" content="${escapeHtml(ogType)}" />`);
  output = upsertHeadTag(output, metaTagPattern("property", "og:url"), `<meta property="og:url" content="${escapeHtml(options.canonicalUrl)}" />`);
  output = upsertHeadTag(output, metaTagPattern("property", "og:title"), `<meta property="og:title" content="${escapeHtml(options.title)}" />`);
  output = upsertHeadTag(
    output,
    metaTagPattern("property", "og:description"),
    `<meta property="og:description" content="${escapeHtml(options.description)}" />`
  );
  output = upsertHeadTag(output, metaTagPattern("property", "og:image"), `<meta property="og:image" content="${escapeHtml(imageUrl)}" />`);
  output = upsertHeadTag(output, metaTagPattern("name", "twitter:card"), `<meta name="twitter:card" content="summary_large_image" />`);
  output = upsertHeadTag(output, metaTagPattern("name", "twitter:title"), `<meta name="twitter:title" content="${escapeHtml(options.title)}" />`);
  output = upsertHeadTag(
    output,
    metaTagPattern("name", "twitter:description"),
    `<meta name="twitter:description" content="${escapeHtml(options.description)}" />`
  );
  output = upsertHeadTag(output, metaTagPattern("name", "twitter:image"), `<meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`);
  output = upsertHeadTag(output, metaTagPattern("name", "twitter:image:alt"), `<meta name="twitter:image:alt" content="${escapeHtml(options.title)}" />`);

  if (options.structuredData) {
    const jsonLdTag = `<script type="application/ld+json">\n${serializeJsonLd(options.structuredData)}\n    </script>`;
    output = stripOrReplaceJsonLd(output, jsonLdTag);
  } else if (options.structuredData === null) {
    output = stripOrReplaceJsonLd(output, null);
  }

  if (/<noscript>[\s\S]*?<\/noscript>/i.test(output)) {
    output = output.replace(
      /<noscript>[\s\S]*?<\/noscript>/i,
      () => `<noscript><main><h1>${escapeHtml(options.heading)}</h1><p>${escapeHtml(options.leadText)}</p></main></noscript>`
    );
  }

  if (/<div id="root">[\s\S]*?<\/div>/i.test(output)) {
    const prerendered = buildPrerenderedRoot(options.heading, options.leadText, options.mainBodyHtml);
    output = output.replace(/<div id="root">[\s\S]*?<\/div>/i, () => prerendered);
  }

  return output;
};

export const injectRobotsMetaOnly = (shellHtml: string, robotsContent: string): string =>
  upsertHeadTag(shellHtml, metaTagPattern("name", "robots"), `<meta name="robots" content="${escapeHtml(robotsContent)}" />`);

export const fetchAppShell = async (context: EdgeExecutionContext, url: URL): Promise<Response | null> => {
  if (!context.env?.ASSETS?.fetch) {
    return null;
  }

  const shellUrl = new URL("/", url.origin);
  const shellRequest = new Request(shellUrl.toString(), {
    method: "GET",
    headers: { Accept: "text/html" },
  });

  try {
    return await context.env.ASSETS.fetch(shellRequest);
  } catch {
    return null;
  }
};

const createHtmlResponse = (requestMethod: string, html: string, status: number, headersInit: Record<string, string>): Response => {
  const headers = new Headers({
    "Content-Type": "text/html; charset=utf-8",
    ...headersInit,
  });

  return new Response(requestMethod === "HEAD" ? null : html, {
    status,
    headers,
  });
};

const renderNotFoundPage = async (
  context: EdgeExecutionContext,
  url: URL,
  title: string,
  heading: string,
  description: string,
  backHref: string,
  backLabel: string
): Promise<Response> => {
  const shellResponse = await fetchAppShell(context, url);
  const canonicalUrl = `${SITE_ORIGIN}${url.pathname}`;

  if (shellResponse && shellResponse.ok) {
    const shellHtml = await shellResponse.text();
    const html = injectSeoIntoShell(shellHtml, {
      title,
      description,
      canonicalUrl,
      robots: NOINDEX_ROBOTS,
      structuredData: null,
      heading,
      leadText: description,
      mainBodyHtml: `        <p><a href="${escapeHtml(backHref)}">${escapeHtml(backLabel)}</a></p>`,
    });

    return createHtmlResponse(context.request.method, html, 404, {
      "X-Robots-Tag": NOINDEX_ROBOTS,
      "Cache-Control": "public, max-age=60",
    });
  }

  const fallbackHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8" /><title>${escapeHtml(title)}</title><meta name="robots" content="${NOINDEX_ROBOTS}" /></head><body><main data-seo-prerendered="true"><h1>${escapeHtml(heading)}</h1><p>${escapeHtml(description)}</p><p><a href="${escapeHtml(backHref)}">${escapeHtml(backLabel)}</a></p></main></body></html>`;

  return createHtmlResponse(context.request.method, fallbackHtml, 404, {
    "X-Robots-Tag": NOINDEX_ROBOTS,
    "Cache-Control": "public, max-age=60",
  });
};

const buildCategoryPageHtml = (shellHtml: string, category: CanonicalCategory, templates: PromptTemplateRecord[]): string => {
  const canonicalUrl = `${SITE_ORIGIN}/templates/${category.slug}/`;

  const structuredData: Record<string, unknown> = {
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
          url: `${SITE_ORIGIN}/`,
        },
        publisher: PUBLISHER_ORG,
        ...(templates.length > 0
          ? {
              mainEntity: {
                "@type": "ItemList",
                name: `${category.label} AI Prompt Templates`,
                numberOfItems: templates.length,
                itemListElement: templates.map((item, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: item.title,
                  url: `${SITE_ORIGIN}/template/${item.id}`,
                })),
              },
            }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_ORIGIN}/` },
          { "@type": "ListItem", position: 2, name: "Templates", item: `${SITE_ORIGIN}/templates/` },
          { "@type": "ListItem", position: 3, name: category.label, item: canonicalUrl },
        ],
      },
    ],
  };

  const templateListHtml =
    templates.length > 0
      ? `        <section>\n          <h2>Curated ${escapeHtml(category.label)} prompt templates</h2>\n          <ul>\n${templates
          .map((item) => {
            const summary = truncateText(item.description || item.system_prompt || "", 140);
            return `            <li><a href="/template/${item.id}">${escapeHtml(item.title)}</a>${summary ? ` — ${escapeHtml(summary)}` : ""}</li>`;
          })
          .join("\n")}\n          </ul>\n        </section>`
      : "";

  const categoryNavHtml = `        <section>\n          <h2>Browse all categories</h2>\n          <ul>\n${CANONICAL_CATEGORIES.map(
    (item) => `            <li><a href="/templates/${item.slug}/">${escapeHtml(item.label)}</a></li>`
  ).join("\n")}\n          </ul>\n        </section>`;

  return injectSeoIntoShell(shellHtml, {
    title: category.seoTitle,
    description: category.description,
    canonicalUrl,
    keywords: category.keywords,
    robots: "index, follow",
    structuredData,
    heading: category.heading,
    leadText: category.description,
    mainBodyHtml: [templateListHtml, categoryNavHtml].filter(Boolean).join("\n"),
  });
};

export const handleTemplateCategoryRoute = async (context: EdgeExecutionContext, url: URL, rawSlug: string, hasTrailingSlash: boolean): Promise<Response> => {
  const category = getCategoryBySlug(rawSlug);

  if (!category) {
    return renderNotFoundPage(
      context,
      url,
      "Category Not Found | Promplify",
      "Category Not Found",
      "The prompt template category you requested could not be found.",
      "/templates/",
      "Browse all prompt templates"
    );
  }

  if (!hasTrailingSlash || rawSlug !== category.slug) {
    const target = new URL(`/templates/${category.slug}/${url.search}`, url.origin);
    return Response.redirect(target.toString(), 301);
  }

  const cached = await matchEdgeCache(context.request, url);
  if (cached) {
    return cached;
  }

  const shellResponse = await fetchAppShell(context, url);
  if (!shellResponse || !shellResponse.ok) {
    return shellResponse ?? context.next();
  }

  const shellHtml = await shellResponse.text();
  const supabaseConfig = resolveSupabaseConfig(context.env);
  let templates: PromptTemplateRecord[] = [];
  let upstreamOk = false;

  if (supabaseConfig) {
    const query = `/rest/v1/prompt_template?select=id,slug,title,description,system_prompt,category,tags,is_featured&is_listed=eq.true&category=eq.${encodeURIComponent(
      category.name
    )}&order=is_featured.desc,id.asc&limit=50`;
    const result = await fetchSupabaseRest<PromptTemplateRecord[]>(supabaseConfig, query);
    if (result.ok && Array.isArray(result.data)) {
      templates = result.data;
      upstreamOk = true;
    }
  }

  const html = buildCategoryPageHtml(shellHtml, category, templates);
  const response = createHtmlResponse(context.request.method, html, 200, {
    "Cache-Control": upstreamOk ? PUBLIC_CACHE_CONTROL : "public, max-age=60",
  });

  if (upstreamOk) {
    putEdgeCache(context, url, response);
  }

  return response;
};

export const handleTemplateDetailRoute = async (context: EdgeExecutionContext, url: URL, rawId: string, hasTrailingSlash = false): Promise<Response> => {
  if (!isNumericTemplateId(rawId)) {
    return renderNotFoundPage(
      context,
      url,
      "Template Not Found | Promplify",
      "Template Not Found",
      "The template you're looking for might have been removed or is no longer accessible.",
      "/templates/",
      "Browse templates"
    );
  }

  if (hasTrailingSlash) {
    const target = new URL(`/template/${rawId}${url.search}`, url.origin);
    return Response.redirect(target.toString(), 301);
  }

  const cached = await matchEdgeCache(context.request, url);
  if (cached) {
    return cached;
  }

  const shellResponse = await fetchAppShell(context, url);
  if (!shellResponse || !shellResponse.ok) {
    return shellResponse ?? context.next();
  }

  const supabaseConfig = resolveSupabaseConfig(context.env);
  if (!supabaseConfig) {
    return shellResponse;
  }

  const query = `/rest/v1/prompt_template?select=id,slug,title,description,system_prompt,user_prompt,category,tags,use_cases,is_featured,is_listed,created_at,updated_at&id=eq.${encodeURIComponent(
    rawId
  )}&limit=1`;
  const result = await fetchSupabaseRest<PromptTemplateRecord[]>(supabaseConfig, query);

  if (!result.ok || !Array.isArray(result.data)) {
    return shellResponse;
  }

  const template = result.data[0];
  if (!template) {
    return renderNotFoundPage(
      context,
      url,
      "Template Not Found | Promplify",
      "Template Not Found",
      "The template you're looking for might have been removed or is no longer accessible.",
      "/templates/",
      "Browse templates"
    );
  }

  const shellHtml = await shellResponse.text();
  const canonicalUrl = `${SITE_ORIGIN}/template/${template.id}`;
  const isListed = template.is_listed !== false;
  const description = truncateText(template.description || template.system_prompt || "A reusable AI prompt template on Promplify.", 160);
  const category = getCategoryByName(template.category);
  const keywords = ["AI prompt template", template.title, ...(template.tags ?? []), ...(category ? [category.label] : [])].join(", ");

  const breadcrumbItems: Array<Record<string, unknown>> = [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_ORIGIN}/` },
    { "@type": "ListItem", position: 2, name: "Templates", item: `${SITE_ORIGIN}/templates/` },
  ];
  if (category) {
    breadcrumbItems.push({
      "@type": "ListItem",
      position: 3,
      name: category.label,
      item: `${SITE_ORIGIN}/templates/${category.slug}/`,
    });
  }
  breadcrumbItems.push({
    "@type": "ListItem",
    position: breadcrumbItems.length + 1,
    name: template.title,
    item: canonicalUrl,
  });

  const structuredData = isListed
    ? {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "CreativeWork",
            name: template.title,
            description,
            url: canonicalUrl,
            ...(template.created_at ? { dateCreated: template.created_at } : {}),
            ...(template.updated_at ? { dateModified: template.updated_at } : {}),
            ...(template.tags && template.tags.length > 0 ? { keywords: template.tags.join(", ") } : {}),
            author: PUBLISHER_ORG,
            publisher: PUBLISHER_ORG,
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: breadcrumbItems,
          },
        ],
      }
    : null;

  const bodyParts: string[] = [];
  if (category) {
    bodyParts.push(`        <p>Category: <a href="/templates/${category.slug}/">${escapeHtml(category.label)}</a></p>`);
  }
  if (template.system_prompt) {
    bodyParts.push(`        <section>\n          <h2>System Prompt</h2>\n          <pre>${escapeHtml(template.system_prompt)}</pre>\n        </section>`);
  }
  if (template.user_prompt) {
    bodyParts.push(`        <section>\n          <h2>User Prompt</h2>\n          <pre>${escapeHtml(template.user_prompt)}</pre>\n        </section>`);
  }
  if (template.use_cases && template.use_cases.length > 0) {
    bodyParts.push(
      `        <section>\n          <h2>Use Cases</h2>\n          <ul>\n${template.use_cases
        .map((item) => `            <li>${escapeHtml(item)}</li>`)
        .join("\n")}\n          </ul>\n        </section>`
    );
  }

  const html = injectSeoIntoShell(shellHtml, {
    title: `${template.title} | Promplify`,
    description,
    canonicalUrl,
    keywords,
    robots: isListed ? "index, follow" : NOINDEX_ROBOTS,
    structuredData,
    heading: template.title,
    leadText: description,
    mainBodyHtml: bodyParts.join("\n"),
  });

  const headers: Record<string, string> = {
    "Cache-Control": PUBLIC_CACHE_CONTROL,
  };
  if (!isListed) {
    headers["X-Robots-Tag"] = NOINDEX_ROBOTS;
  }

  const response = createHtmlResponse(context.request.method, html, 200, headers);
  putEdgeCache(context, url, response);
  return response;
};

export const handleDiscoverPromptRoute = async (context: EdgeExecutionContext, url: URL, rawId: string, hasTrailingSlash = false): Promise<Response> => {
  if (!isValidUuid(rawId)) {
    return renderNotFoundPage(
      context,
      url,
      "Prompt Not Found | Promplify Discover",
      "Prompt Not Found",
      "The community prompt you're looking for might have been removed or is no longer accessible.",
      "/discover/",
      "Return to Discover"
    );
  }

  if (hasTrailingSlash) {
    const target = new URL(`/discover/prompt/${rawId}${url.search}`, url.origin);
    return Response.redirect(target.toString(), 301);
  }

  const cached = await matchEdgeCache(context.request, url);
  if (cached) {
    return cached;
  }

  const shellResponse = await fetchAppShell(context, url);
  if (!shellResponse || !shellResponse.ok) {
    return shellResponse ?? context.next();
  }

  const supabaseConfig = resolveSupabaseConfig(context.env);
  if (!supabaseConfig) {
    return shellResponse;
  }

  const query = `/rest/v1/plaza_prompts?select=id,likes_count,created_at,prompt:prompts(title,description,system_prompt)&id=eq.${encodeURIComponent(
    rawId
  )}&limit=1`;
  const result = await fetchSupabaseRest<DiscoverPromptRecord[]>(supabaseConfig, query);

  if (!result.ok || !Array.isArray(result.data)) {
    return shellResponse;
  }

  const row = result.data[0];
  const prompt = Array.isArray(row?.prompt) ? row.prompt[0] : row?.prompt;
  if (!row || !prompt || !prompt.title) {
    return renderNotFoundPage(
      context,
      url,
      "Prompt Not Found | Promplify Discover",
      "Prompt Not Found",
      "The community prompt you're looking for might have been removed or is no longer accessible.",
      "/discover/",
      "Return to Discover"
    );
  }

  const shellHtml = await shellResponse.text();
  const canonicalUrl = `${SITE_ORIGIN}/discover/prompt/${row.id}`;
  const description = truncateText(prompt.description || prompt.system_prompt || `Explore the "${prompt.title}" prompt shared on Promplify Discover.`, 160);
  const title = `${prompt.title} | Promplify Discover`;

  const structuredData: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        name: prompt.title,
        description,
        url: canonicalUrl,
        ...(row.created_at ? { datePublished: row.created_at } : {}),
        interactionStatistic: {
          "@type": "InteractionCounter",
          interactionType: "https://schema.org/LikeAction",
          userInteractionCount: row.likes_count ?? 0,
        },
        publisher: PUBLISHER_ORG,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_ORIGIN}/` },
          { "@type": "ListItem", position: 2, name: "Discover", item: `${SITE_ORIGIN}/discover/` },
          { "@type": "ListItem", position: 3, name: prompt.title, item: canonicalUrl },
        ],
      },
    ],
  };

  const mainBodyHtml = prompt.system_prompt
    ? `        <section>\n          <h2>System Prompt</h2>\n          <pre>${escapeHtml(prompt.system_prompt)}</pre>\n        </section>`
    : "";

  const html = injectSeoIntoShell(shellHtml, {
    title,
    description,
    canonicalUrl,
    keywords: `AI prompt, ${prompt.title}, prompt sharing, community prompts, Promplify Discover`,
    robots: "index, follow",
    structuredData,
    heading: prompt.title,
    leadText: description,
    mainBodyHtml,
  });

  const response = createHtmlResponse(context.request.method, html, 200, {
    "Cache-Control": PUBLIC_CACHE_CONTROL,
  });
  putEdgeCache(context, url, response);
  return response;
};

export const handleShareRoute = async (context: EdgeExecutionContext, url: URL): Promise<Response> => {
  const shellResponse = await fetchAppShell(context, url);
  if (!shellResponse) {
    return context.next();
  }

  const shellHtml = await shellResponse.text();
  const injectedHtml = injectRobotsMetaOnly(shellHtml, NOINDEX_ROBOTS);

  return createHtmlResponse(context.request.method, injectedHtml, shellResponse.status, {
    "X-Robots-Tag": NOINDEX_ROBOTS,
    "Cache-Control": "private, no-store",
  });
};
