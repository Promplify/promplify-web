import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { buildPublicTemplatesHeaders, buildPublicTemplatesUrl, fetchPublicPromptTemplates } from "../src/lib/publicTemplates.ts";
import { hasPotentialSupabaseSession } from "../src/lib/supabaseSessionHint.ts";
import { estimateTokenCount } from "../src/lib/tokenCounter.ts";

const indexHtml = await readFile(new URL("../index.html", import.meta.url), "utf8");
const mainTsx = await readFile(new URL("../src/main.tsx", import.meta.url), "utf8");
const templatesPage = await readFile(new URL("../src/pages/Templates.tsx", import.meta.url), "utf8");
const templateDetailPage = await readFile(new URL("../src/pages/template/TemplatePage.tsx", import.meta.url), "utf8");
const sharedPromptPage = await readFile(new URL("../src/pages/share/SharedPrompt.tsx", import.meta.url), "utf8");
const discoverPage = await readFile(new URL("../src/pages/Discover.tsx", import.meta.url), "utf8");
const discoverPromptPage = await readFile(new URL("../src/pages/discover/DiscoverPromptPage.tsx", import.meta.url), "utf8");
const heroTsx = await readFile(new URL("../src/components/landing/Hero.tsx", import.meta.url), "utf8");
const navigationTsx = await readFile(new URL("../src/components/landing/Navigation.tsx", import.meta.url), "utf8");
const userNavTsx = await readFile(new URL("../src/components/landing/UserNav.tsx", import.meta.url), "utf8");
const sessionTrackingTs = await readFile(new URL("../src/hooks/useProductSessionTracking.ts", import.meta.url), "utf8");
const sitemapXml = await readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8");
const routeGenerator = await readFile(new URL("../scripts/generate-static-route-html.mjs", import.meta.url), "utf8");

const createMockStorage = (entries) => {
  const keys = Object.keys(entries);
  return {
    length: keys.length,
    key: (index) => keys[index] ?? null,
    getItem: (key) => (Object.prototype.hasOwnProperty.call(entries, key) ? entries[key] : null),
  };
};

test("estimates token counts without importing gpt-tokenizer synchronously", () => {
  assert.equal(estimateTokenCount(""), 0);
  assert.equal(estimateTokenCount("   "), 0);
  assert.equal(estimateTokenCount("Act as a senior software engineer reviewing TypeScript code."), 15);
  assert.ok(estimateTokenCount("你好世界") >= 3);
  assert.doesNotMatch(templatesPage, /from\s+["']gpt-tokenizer/);
  assert.doesNotMatch(templateDetailPage, /from\s+["']gpt-tokenizer/);
});

test("detects persisted or in-flight Supabase sessions accurately", () => {
  const emptyStorage = createMockStorage({});
  assert.equal(hasPotentialSupabaseSession(emptyStorage, "", ""), false);
  assert.equal(hasPotentialSupabaseSession(createMockStorage({ theme: "dark" }), "foo=bar", "?utm=1"), false);
  assert.equal(hasPotentialSupabaseSession(createMockStorage({ "sb-abc-auth-token": "null" }), "", ""), false);

  assert.equal(hasPotentialSupabaseSession(createMockStorage({ "sb-abc-auth-token": '{"access_token":"x"}' }), "", ""), true);
  assert.equal(hasPotentialSupabaseSession(emptyStorage, "sb-abc-auth-token=1", ""), true);
  assert.equal(hasPotentialSupabaseSession(emptyStorage, "", "#access_token=abc"), true);
  assert.equal(hasPotentialSupabaseSession(emptyStorage, "", "?code=pkce-code"), true);

  const throwingStorage = {
    get length() {
      throw new Error("SecurityError");
    },
    key: () => null,
    getItem: () => null,
  };
  assert.equal(hasPotentialSupabaseSession(throwingStorage, "", ""), true);
});

test("keeps Supabase off the static homepage and templates critical paths", () => {
  assert.doesNotMatch(navigationTsx, /^import\s+.*from\s+["']@\/lib\/supabase["']/m);
  assert.doesNotMatch(navigationTsx, /^import\s+.*from\s+["']@\/services\/promptService["']/m);
  assert.doesNotMatch(userNavTsx, /^import\s+.*from\s+["']@\/lib\/supabase["']/m);
  assert.doesNotMatch(sessionTrackingTs, /^import\s+.*from\s+["']@\/lib\/supabase["']/m);
  assert.doesNotMatch(sessionTrackingTs, /^import\s+.*from\s+["']@\/services\/productAnalyticsService["']/m);
  assert.doesNotMatch(templatesPage, /^import\s+.*from\s+["']@\/lib\/supabase["']/m);
});

test("fetches public prompt templates cleanly for both publishable and legacy keys", async () => {
  const publishableHeaders = buildPublicTemplatesHeaders("sb_publishable_demo", 0, 29);
  assert.equal(publishableHeaders.apikey, "sb_publishable_demo");
  assert.equal(publishableHeaders.Authorization, undefined);
  assert.equal(publishableHeaders.Range, "0-29");

  const legacyHeaders = buildPublicTemplatesHeaders("eyJhbGciOiJIUzI1NiJ9.payload.sig", 30, 59);
  assert.equal(legacyHeaders.Authorization, "Bearer eyJhbGciOiJIUzI1NiJ9.payload.sig");

  const searchUrl = buildPublicTemplatesUrl("https://example.supabase.co/", "Claude");
  assert.match(searchUrl, /^https:\/\/example\.supabase\.co\/rest\/v1\/prompt_template\?/);
  assert.match(searchUrl, /or=%28title\.ilike\.%25Claude%25/);
  const searchParams = new URL(searchUrl).searchParams;
  assert.equal(searchParams.get("is_listed"), "eq.true");
  assert.equal(searchParams.get("category"), null);
  assert.equal(searchParams.get("order"), "is_featured.desc,views.desc,id.desc");

  const categoryUrl = buildPublicTemplatesUrl("https://example.supabase.co/", "SQL", "Data & SQL");
  const categoryParams = new URL(categoryUrl).searchParams;
  assert.equal(categoryParams.get("is_listed"), "eq.true");
  assert.equal(categoryParams.get("category"), "eq.Data & SQL");
  assert.equal(categoryParams.get("order"), "is_featured.desc,views.desc,id.desc");

  let capturedUrl = "";
  let capturedHeaders = {};
  const mockFetch = async (input, init) => {
    capturedUrl = String(input);
    capturedHeaders = init?.headers ?? {};
    return Response.json([
      {
        id: 1,
        title: "Code Reviewer",
        system_prompt: "Review this pull request.",
        category: "Coding",
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z",
      },
    ]);
  };

  const rows = await fetchPublicPromptTemplates(0, 29, "", mockFetch, {
    url: "https://example.supabase.co",
    key: "sb_publishable_demo",
  });
  assert.equal(rows.length, 1);
  assert.equal(rows[0].title, "Code Reviewer");
  const capturedParams = new URL(capturedUrl).searchParams;
  assert.equal(capturedParams.get("is_listed"), "eq.true");
  assert.equal(capturedParams.get("order"), "is_featured.desc,views.desc,id.desc");
  assert.equal(capturedParams.get("category"), null);
  assert.equal(capturedHeaders.apikey, "sb_publishable_demo");

  await fetchPublicPromptTemplates(
    0,
    14,
    "",
    mockFetch,
    {
      url: "https://example.supabase.co",
      key: "sb_publishable_demo",
    },
    "Coding"
  );
  assert.equal(new URL(capturedUrl).searchParams.get("category"), "eq.Coding");
});

test("defers third-party analytics and Sentry off the initial render path", () => {
  assert.match(indexHtml, /interactionEvents\s*=\s*\["pointerdown", "keydown", "touchstart", "scroll"\]/);
  assert.match(indexHtml, /window\.setTimeout\(/);
  assert.match(mainTsx, /createRoot\(document\.getElementById\("root"\)!\)\.render\(<App \/>\);[\s\S]*scheduleSentryInit/);
});

test("keeps sitemap concise and includes CollectionPage structured data and route preloads", () => {
  assert.doesNotMatch(sitemapXml, /<changefreq>/);
  assert.doesNotMatch(sitemapXml, /<priority>/);
  assert.match(sitemapXml, /<lastmod>2026-12-07<\/lastmod>/);
  assert.match(routeGenerator, /"@type": "CollectionPage"/);
  assert.match(routeGenerator, /"@type": "ItemList"/);
  assert.match(routeGenerator, /preloadChunkPrefix: "Templates-"/);
});

test("prevents CLS across detail pages, discover, infinite scroll, and hero overlays", () => {
  // Detail and share pages pin the footer below the viewport fold and separate loading/loaded keys
  assert.match(templateDetailPage, /min-h-screen bg-white text-zinc-950 flex flex-col/);
  assert.match(templateDetailPage, /flex-1 min-h-screen w-full max-w-7xl/);
  assert.match(templateDetailPage, /key="template-loading"/);
  assert.match(templateDetailPage, /key="template-loaded"/);
  assert.match(sharedPromptPage, /min-h-screen bg-white text-zinc-950 flex flex-col/);
  assert.match(sharedPromptPage, /flex-1 min-h-screen w-full max-w-7xl/);
  assert.match(sharedPromptPage, /key="share-loading"/);
  assert.match(sharedPromptPage, /key="share-loaded"/);
  assert.match(discoverPromptPage, /min-h-screen bg-\[#FAFAFB\] text-zinc-950 flex flex-col/);
  assert.match(discoverPromptPage, /flex-1 min-h-screen w-full max-w-7xl/);
  assert.match(discoverPromptPage, /key="discover-prompt-loading"/);
  assert.match(discoverPromptPage, /key="discover-prompt-loaded"/);

  // Discover does not render a collapsible featured skeleton above Shared Prompt Library
  assert.doesNotMatch(discoverPage, /isLoading \|\| featuredPrompts\.length > 0/);
  assert.match(discoverPage, /min-h-screen bg-\[#FAFAFB\] text-zinc-950 flex flex-col/);

  // Templates uses user-initiated pagination with synchronous skeletons to avoid footer CLS
  assert.doesNotMatch(templatesPage, /useInView/);
  assert.match(templatesPage, /Load More Templates/);
  assert.match(templatesPage, /key="templates-load-more-skeleton"/);

  // Hero uses a static light workspace preview with reserved grid height and no blocking third-party embed
  assert.match(heroTsx, /from-\[#FAFAFB\] to-white/);
  assert.match(heroTsx, /rounded-xl border border-\[#E4E4E7\] bg-white/);
  assert.match(heroTsx, /lg:min-h-\[310px\]/);
  assert.doesNotMatch(heroTsx, /productHunt|producthunt|<iframe/i);
});
