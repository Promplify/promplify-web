import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { hasPotentialSupabaseSession } from "../src/lib/supabaseSessionHint.ts";
import { estimateTokenCount } from "../src/lib/tokenCounter.ts";

const indexHtml = await readFile(new URL("../index.html", import.meta.url), "utf8");
const mainTsx = await readFile(new URL("../src/main.tsx", import.meta.url), "utf8");
const templatesPage = await readFile(new URL("../src/pages/Templates.tsx", import.meta.url), "utf8");
const templateDetailPage = await readFile(new URL("../src/pages/template/TemplatePage.tsx", import.meta.url), "utf8");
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

test("keeps Supabase off the static homepage critical path", () => {
  assert.doesNotMatch(navigationTsx, /^import\s+.*from\s+["']@\/lib\/supabase["']/m);
  assert.doesNotMatch(navigationTsx, /^import\s+.*from\s+["']@\/services\/promptService["']/m);
  assert.doesNotMatch(userNavTsx, /^import\s+.*from\s+["']@\/lib\/supabase["']/m);
  assert.doesNotMatch(sessionTrackingTs, /^import\s+.*from\s+["']@\/lib\/supabase["']/m);
  assert.doesNotMatch(sessionTrackingTs, /^import\s+.*from\s+["']@\/services\/productAnalyticsService["']/m);
});

test("defers third-party analytics and Sentry off the initial render path", () => {
  assert.match(indexHtml, /interactionEvents\s*=\s*\["pointerdown", "keydown", "touchstart", "scroll"\]/);
  assert.match(indexHtml, /window\.setTimeout\(/);
  assert.match(mainTsx, /createRoot\(document\.getElementById\("root"\)!\)\.render\(<App \/>\);[\s\S]*scheduleSentryInit/);
});

test("keeps sitemap concise and includes CollectionPage structured data for templates", () => {
  assert.doesNotMatch(sitemapXml, /<changefreq>/);
  assert.doesNotMatch(sitemapXml, /<priority>/);
  assert.match(sitemapXml, /<lastmod>2026-12-07<\/lastmod>/);
  assert.match(routeGenerator, /"@type": "CollectionPage"/);
  assert.match(routeGenerator, /"@type": "ItemList"/);
});
