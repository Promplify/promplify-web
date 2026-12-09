import {
  CANONICAL_CATEGORIES,
  type EdgeExecutionContext,
  SITE_ORIGIN,
  escapeHtml,
  fetchSupabaseRest,
  matchEdgeCache,
  putEdgeCache,
  resolveSupabaseConfig,
} from "./seoEdge.ts";

export interface SitemapTemplateRow {
  id: number;
  updated_at?: string | null;
}

export interface SitemapDiscoverRow {
  id: string;
  created_at?: string | null;
}

export interface SitemapUrlEntry {
  loc: string;
  lastmod?: string;
}

const CORE_STATIC_PATHS = [
  { path: "/", lastmod: "2026-12-09" },
  { path: "/templates/", lastmod: "2026-12-09" },
  { path: "/discover/", lastmod: "2026-12-09" },
  { path: "/api-docs/", lastmod: "2026-12-09" },
  { path: "/about/", lastmod: "2026-12-09" },
  { path: "/changelog/", lastmod: "2026-12-09" },
  { path: "/privacy/", lastmod: "2026-12-07" },
  { path: "/terms/", lastmod: "2026-12-07" },
] as const;

const SITEMAP_CACHE_CONTROL = "public, max-age=300, s-maxage=3600";

const formatLastMod = (value: string | null | undefined): string | undefined => {
  if (!value) return undefined;
  const isoDate = value.trim().slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(isoDate) ? isoDate : undefined;
};

export const buildSitemapXml = (templates: SitemapTemplateRow[], discoverRows: SitemapDiscoverRow[]): string => {
  const entries: SitemapUrlEntry[] = [];

  for (const item of CORE_STATIC_PATHS) {
    entries.push({
      loc: `${SITE_ORIGIN}${item.path}`,
      lastmod: item.lastmod,
    });
  }

  for (const category of CANONICAL_CATEGORIES) {
    entries.push({
      loc: `${SITE_ORIGIN}/templates/${category.slug}/`,
      lastmod: "2026-12-09",
    });
  }

  for (const template of templates) {
    entries.push({
      loc: `${SITE_ORIGIN}/template/${template.id}`,
      lastmod: formatLastMod(template.updated_at),
    });
  }

  for (const row of discoverRows) {
    entries.push({
      loc: `${SITE_ORIGIN}/discover/prompt/${row.id}`,
      lastmod: formatLastMod(row.created_at),
    });
  }

  const urlNodes = entries
    .map((entry) => {
      const lines = [`  <url>`, `    <loc>${escapeHtml(entry.loc)}</loc>`];
      if (entry.lastmod) {
        lines.push(`    <lastmod>${escapeHtml(entry.lastmod)}</lastmod>`);
      }
      lines.push(`  </url>`);
      return lines.join("\n");
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlNodes}\n</urlset>\n`;
};

export const handleSitemapRequest = async (context: EdgeExecutionContext, url: URL): Promise<Response> => {
  const cached = await matchEdgeCache(context.request, url);
  if (cached) {
    return cached;
  }

  const supabaseConfig = resolveSupabaseConfig(context.env);
  if (!supabaseConfig) {
    return context.next();
  }

  const [templatesResult, discoverResult] = await Promise.all([
    fetchSupabaseRest<SitemapTemplateRow[]>(supabaseConfig, "/rest/v1/prompt_template?select=id,updated_at&is_listed=eq.true&order=id.asc"),
    fetchSupabaseRest<SitemapDiscoverRow[]>(supabaseConfig, "/rest/v1/plaza_prompts?select=id,created_at&order=created_at.desc"),
  ]);

  if (!templatesResult.ok || !Array.isArray(templatesResult.data) || !discoverResult.ok || !Array.isArray(discoverResult.data)) {
    return context.next();
  }

  const xml = buildSitemapXml(templatesResult.data, discoverResult.data);
  const response = new Response(context.request.method === "HEAD" ? null : xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": SITEMAP_CACHE_CONTROL,
    },
  });

  putEdgeCache(context, url, response);
  return response;
};
