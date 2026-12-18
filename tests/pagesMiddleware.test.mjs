import assert from "node:assert/strict";
import { test } from "node:test";
import { isAppShellPath, onRequest } from "../functions/_middleware.ts";

const SHELL_TEMPLATE = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="canonical" href="https://promplify.com/" />
    <title>AI Prompt Library | Promplify</title>
    <meta name="description" content="Default description" />
    <meta name="keywords" content="default" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://promplify.com/" />
    <meta property="og:title" content="Default" />
    <meta property="og:description" content="Default" />
    <meta property="og:image" content="https://promplify.com/og-promplify.png" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="Default" />
    <meta name="twitter:description" content="Default" />
    <meta name="twitter:image" content="https://promplify.com/og-promplify.png" />
    <script type="application/ld+json">{"@type":"WebSite"}</script>
  </head>
  <body>
    <noscript><main><h1>Default</h1><p>Default</p></main></noscript>
    <div id="root"><main data-seo-prerendered="true"></main></div>
  </body>
</html>`;

const createContext = (url, overrides = {}) => ({
  request: new Request(url, overrides.requestInit),
  env: {
    SUPABASE_URL: "https://example.supabase.co",
    SUPABASE_PUBLISHABLE_KEY: "sb_publishable_demo",
    ASSETS: {
      async fetch() {
        return new Response(SHELL_TEMPLATE, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } });
      },
    },
    ...(overrides.env || {}),
  },
  next:
    overrides.next ||
    (async () => {
      return new Response("next", { status: 200 });
    }),
});

test("classifies only known client application routes", () => {
  for (const pathname of ["/dashboard", "/template/209", "/share/example", "/discover/prompt/42"]) {
    assert.equal(isAppShellPath(pathname), true, pathname);
  }
  for (const pathname of ["/", "/auth", "/auth/callback", "/templates/", "/unknown", "/api-docs/"]) {
    assert.equal(isAppShellPath(pathname), false, pathname);
  }
});

test("serves the app shell for dynamic application URLs when upstream Supabase config is absent", async () => {
  let assetUrl = "";
  let nextCalled = false;
  const response = await onRequest({
    request: new Request("https://promplify.com/template/209?use=1"),
    env: {
      ASSETS: {
        async fetch(request) {
          assetUrl = request.url;
          return new Response("app shell", { status: 200 });
        },
      },
    },
    async next() {
      nextCalled = true;
      return new Response("next");
    },
  });

  assert.equal(response.status, 200);
  assert.equal(assetUrl, "https://promplify.com/");
  assert.equal(nextCalled, false);
});

test("passes unknown paths to the static asset server", async () => {
  let nextCalled = false;
  await onRequest({
    request: new Request("https://promplify.com/unknown"),
    env: { ASSETS: { fetch: async () => new Response("unexpected") } },
    async next() {
      nextCalled = true;
      return new Response("not found", { status: 404 });
    },
  });

  assert.equal(nextCalled, true);
});

test("serves dynamic /sitemap.xml including categories, listed templates, and discover prompts", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (input) => {
    const url = String(input);
    if (url.includes("/rest/v1/prompt_template")) {
      return Response.json([{ id: 101, updated_at: "2026-12-08T10:00:00Z" }]);
    }
    if (url.includes("/rest/v1/plaza_prompts")) {
      return Response.json([{ id: "11111111-1111-4111-8111-111111111111", created_at: "2026-12-09T01:00:00Z" }]);
    }
    throw new Error(`Unexpected fetch: ${url}`);
  };

  try {
    const response = await onRequest(createContext("https://promplify.com/sitemap.xml"));
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("Content-Type"), "application/xml; charset=utf-8");
    assert.equal(response.headers.get("Cache-Control"), "public, max-age=300, s-maxage=3600");

    const xml = await response.text();
    assert.match(xml, /<loc>https:\/\/promplify\.com\/templates\/coding\/<\/loc>/);
    assert.match(xml, /<loc>https:\/\/promplify\.com\/templates\/data-sql\/<\/loc>/);
    assert.match(xml, /<loc>https:\/\/promplify\.com\/template\/101<\/loc>/);
    assert.match(xml, /<lastmod>2026-12-08<\/lastmod>/);
    assert.match(xml, /<loc>https:\/\/promplify\.com\/discover\/prompt\/11111111-1111-4111-8111-111111111111<\/loc>/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("redirects /templates/:category without trailing slash and serves SSR SEO + s-maxage=3600 for /templates/:category/", async () => {
  const redirectRes = await onRequest(createContext("https://promplify.com/templates/coding?utm=1"));
  assert.equal(redirectRes.status, 301);
  assert.equal(redirectRes.headers.get("Location"), "https://promplify.com/templates/coding/?utm=1");

  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    Response.json([
      {
        id: 7,
        slug: "sql-query-optimizer",
        title: "SQL Query Optimizer",
        description: "Optimize PostgreSQL queries safely.",
        system_prompt: "Analyze EXPLAIN plans.",
        category: "Data & SQL",
        is_featured: true,
        is_listed: true,
      },
    ]);

  try {
    const okRes = await onRequest(createContext("https://promplify.com/templates/data-sql/"));
    assert.equal(okRes.status, 200);
    assert.equal(okRes.headers.get("Cache-Control"), "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400");
    const html = await okRes.text();
    assert.match(html, /<title>Data &amp; SQL AI Prompt Templates \| Promplify<\/title>/);
    assert.match(html, /<link rel="canonical" href="https:\/\/promplify\.com\/templates\/data-sql\/" \/>/);
    assert.match(html, /"@type": "CollectionPage"/);
    assert.match(html, /SQL Query Optimizer/);

    const notFoundRes = await onRequest(createContext("https://promplify.com/templates/non-existent/"));
    assert.equal(notFoundRes.status, 404);
    assert.equal(notFoundRes.headers.get("X-Robots-Tag"), "noindex, nofollow");
    assert.match(await notFoundRes.text(), /<meta name="robots" content="noindex, nofollow" \/>/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("enforces numeric guard, is_listed noindex, and rich SEO metadata on /template/:id", async () => {
  const originalFetch = globalThis.fetch;
  let fetchCount = 0;
  globalThis.fetch = async (input) => {
    fetchCount += 1;
    const url = String(input);
    if (url.includes("id=eq.999")) {
      return Response.json([
        {
          id: 999,
          title: "Unlisted Draft Prompt",
          description: "Internal draft.",
          system_prompt: "Draft prompt.",
          category: "Coding",
          is_listed: false,
        },
      ]);
    }
    if (url.includes("id=eq.42")) {
      return Response.json([
        {
          id: 42,
          title: "PR Architecture Reviewer",
          description: "Review pull requests with a staff lens.",
          system_prompt: "Review PR diff.",
          category: "Coding",
          tags: ["code-review", "architecture"],
          use_cases: ["Pre-merge reviews"],
          is_listed: true,
          created_at: "2026-12-01T00:00:00Z",
          updated_at: "2026-12-08T00:00:00Z",
        },
      ]);
    }
    return Response.json([]);
  };

  try {
    const invalidRes = await onRequest(createContext("https://promplify.com/template/not-a-number"));
    assert.equal(invalidRes.status, 404);
    assert.equal(invalidRes.headers.get("X-Robots-Tag"), "noindex, nofollow");
    assert.match(await invalidRes.text(), /<meta name="robots" content="noindex, nofollow" \/>/);
    assert.equal(fetchCount, 0, "Non-numeric template ID should 404 before querying Supabase");

    const unlistedRes = await onRequest(createContext("https://promplify.com/template/999"));
    assert.equal(unlistedRes.status, 200);
    assert.equal(unlistedRes.headers.get("X-Robots-Tag"), "noindex, nofollow");
    const unlistedHtml = await unlistedRes.text();
    assert.match(unlistedHtml, /<meta name="robots" content="noindex, nofollow" \/>/);
    assert.doesNotMatch(unlistedHtml, /"@type": "CreativeWork"/);

    const listedRes = await onRequest(createContext("https://promplify.com/template/42"));
    assert.equal(listedRes.status, 200);
    assert.equal(listedRes.headers.get("X-Robots-Tag"), null);
    assert.equal(listedRes.headers.get("Cache-Control"), "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400");
    const listedHtml = await listedRes.text();
    assert.match(listedHtml, /<title>PR Architecture Reviewer \| Promplify<\/title>/);
    assert.match(listedHtml, /<link rel="canonical" href="https:\/\/promplify\.com\/template\/42" \/>/);
    assert.match(listedHtml, /<meta property="og:title" content="PR Architecture Reviewer \| Promplify" \/>/);
    assert.match(listedHtml, /"@type": "CreativeWork"/);
    assert.match(listedHtml, /"@type": "BreadcrumbList"/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("enforces UUID guard and injects SEO metadata on /discover/prompt/:id and noindex on /share/:token", async () => {
  const originalFetch = globalThis.fetch;
  let fetchCount = 0;
  const validUuid = "11111111-1111-4111-8111-111111111111";

  globalThis.fetch = async (input) => {
    fetchCount += 1;
    if (String(input).includes(validUuid)) {
      return Response.json([
        {
          id: validUuid,
          likes_count: 14,
          created_at: "2026-12-02T00:00:00Z",
          prompt: {
            title: "Staff SQL Debugger",
            description: "Analyze slow SQL queries.",
            system_prompt: "Inspect EXPLAIN ANALYZE.",
          },
        },
      ]);
    }
    return Response.json([]);
  };

  try {
    const invalidDiscoverRes = await onRequest(createContext("https://promplify.com/discover/prompt/42"));
    assert.equal(invalidDiscoverRes.status, 404);
    assert.equal(invalidDiscoverRes.headers.get("X-Robots-Tag"), "noindex, nofollow");
    assert.equal(fetchCount, 0, "Invalid UUID should 404 before querying Supabase");

    const validDiscoverRes = await onRequest(createContext(`https://promplify.com/discover/prompt/${validUuid}`));
    assert.equal(validDiscoverRes.status, 200);
    assert.equal(validDiscoverRes.headers.get("Cache-Control"), "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400");
    const discoverHtml = await validDiscoverRes.text();
    assert.match(discoverHtml, /<title>Staff SQL Debugger \| Promplify Discover<\/title>/);
    assert.match(discoverHtml, new RegExp(`<link rel="canonical" href="https://promplify\\.com/discover/prompt/${validUuid}" />`));
    assert.match(discoverHtml, /"@type": "CreativeWork"/);
    assert.match(discoverHtml, /"userInteractionCount": 14/);

    const shareRes = await onRequest(createContext("https://promplify.com/share/secret-share-token"));
    assert.equal(shareRes.status, 200);
    assert.equal(shareRes.headers.get("X-Robots-Tag"), "noindex, nofollow");
    assert.equal(shareRes.headers.get("Cache-Control"), "private, no-store");
    const shareHtml = await shareRes.text();
    assert.match(shareHtml, /<meta name="robots" content="noindex, nofollow" \/>/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("301 redirects trailing-slash /template/:id/ and /discover/prompt/:id/ to slashless canonical URLs while keeping invalid IDs 404", async () => {
  const validUuid = "11111111-1111-4111-8111-111111111111";

  const templateRedirect = await onRequest(createContext("https://promplify.com/template/250/?use=1"));
  assert.equal(templateRedirect.status, 301);
  assert.equal(templateRedirect.headers.get("Location"), "https://promplify.com/template/250?use=1");

  const invalidTemplateSlash = await onRequest(createContext("https://promplify.com/template/not-a-number/"));
  assert.equal(invalidTemplateSlash.status, 404);

  const discoverRedirect = await onRequest(createContext(`https://promplify.com/discover/prompt/${validUuid}/?utm=1`));
  assert.equal(discoverRedirect.status, 301);
  assert.equal(discoverRedirect.headers.get("Location"), `https://promplify.com/discover/prompt/${validUuid}?utm=1`);

  const invalidDiscoverSlash = await onRequest(createContext("https://promplify.com/discover/prompt/42/"));
  assert.equal(invalidDiscoverSlash.status, 404);
});
