import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cp, mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const generator = await readFile(new URL("../scripts/generate-static-route-html.mjs", import.meta.url), "utf8");
const redirects = await readFile(new URL("../public/_redirects", import.meta.url), "utf8");
const sitemap = await readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8");
const indexHtml = await readFile(new URL("../index.html", import.meta.url), "utf8");
const privacyPage = await readFile(new URL("../src/pages/Privacy.tsx", import.meta.url), "utf8");
const termsPage = await readFile(new URL("../src/pages/Terms.tsx", import.meta.url), "utf8");
const aboutPage = await readFile(new URL("../src/pages/About.tsx", import.meta.url), "utf8");
const changelogPage = await readFile(new URL("../src/pages/Changelog.tsx", import.meta.url), "utf8");

test("generates canonical static pages for public legal and editorial routes", () => {
  for (const route of ["privacy", "terms", "about", "changelog"]) {
    assert.match(generator, new RegExp(`outputPath: "${route}"[\\s\\S]*?urlPath: "/${route}/"`));
    assert.match(redirects, new RegExp(`^/${route} /${route}/ 301$`, "m"));
    assert.match(sitemap, new RegExp(`<loc>https://promplify\\.com/${route}/</loc>`));
  }

  assert.match(privacyPage, /canonicalPath="\/privacy\/"/);
  assert.match(termsPage, /canonicalPath="\/terms\/"/);
  assert.match(aboutPage, /canonicalPath="\/about\/"/);
  assert.match(changelogPage, /canonicalPath="\/changelog\/"/);
});

test("serves settings without an internal redirect target", () => {
  assert.match(generator, /outputPath: "settings"[\s\S]*?urlPath: "\/settings\/"[\s\S]*?robots: "noindex, follow"/);
  assert.match(redirects, /^\/settings \/settings\/ 301$/m);
});

test("serves direct auth and callback routes through the app shell", () => {
  assert.match(generator, /outputPath: "auth"[\s\S]*?urlPath: "\/auth\/"[\s\S]*?robots: "noindex, nofollow"/);
  assert.match(generator, /outputPath: "auth\/callback"[\s\S]*?urlPath: "\/auth\/callback\/"[\s\S]*?robots: "noindex, nofollow"/);
});

test("replaces multiline metadata instead of appending duplicate tags", () => {
  assert.match(generator, /const metaTagPattern/);
  assert.match(generator, /metaTagPattern\("name", "description"\)/);
  assert.ok(generator.includes("new RegExp(`<meta\\\\s+${attribute}="));
});

test("uses accurate website structured data without unverifiable reviews", () => {
  assert.match(indexHtml, /"@type": "WebSite"/);
  assert.match(indexHtml, /"@type": "Organization"/);
  assert.doesNotMatch(indexHtml, /"@type": "SoftwareApplication"/);
  assert.doesNotMatch(indexHtml, /aggregateRating|"review"/);
});

test("provides a static home page heading without JavaScript", () => {
  assert.match(indexHtml, /<noscript>[\s\S]*?<h1>Promplify AI Prompt Management and Optimization<\/h1>/);
  assert.match(indexHtml, /<div id="root">[\s\S]*?<main\s+data-seo-prerendered="true"[\s\S]*?<h1>Promplify AI Prompt Management and Optimization<\/h1>/);
});

test("generates a route-specific static heading for every public shell", () => {
  assert.match(generator, /heading: "Reusable AI prompt templates"/);
  assert.match(generator, /heading: "Discover shared AI prompts"/);
  assert.match(generator, /heading: "Promplify API documentation"/);
  assert.match(generator, /heading: "About Promplify"/);
  assert.match(generator, /heading: "Promplify changelog"/);
  assert.ok(generator.includes("/<noscript>[\\s\\S]*?<\\/noscript>/"));
  assert.ok(generator.includes("<h1>${escapeAttribute(route.heading)}</h1>"));
  assert.ok(generator.includes('data-seo-prerendered="true"'));
});

test("generates canonical /templates/:category/ static shells and 301 redirects for all 8 categories", async () => {
  const categories = [
    { slug: "coding", label: "Coding" },
    { slug: "writing", label: "Writing" },
    { slug: "marketing", label: "Marketing" },
    { slug: "research", label: "Research" },
    { slug: "data-sql", label: "Data & SQL" },
    { slug: "product", label: "Product" },
    { slug: "support", label: "Support" },
    { slug: "workflows", label: "Workflows" },
  ];

  for (const cat of categories) {
    assert.match(redirects, new RegExp(`^/templates/${cat.slug} /templates/${cat.slug}/ 301$`, "m"));
  }

  const tempDir = await mkdtemp(path.join(os.tmpdir(), "promplify-category-shells-"));
  try {
    const tempDist = path.join(tempDir, "dist");
    await cp(path.join(repoRoot, "index.html"), path.join(tempDist, "index.html"), { recursive: true });
    const run = spawnSync(process.execPath, [path.join(repoRoot, "scripts/generate-static-route-html.mjs")], {
      cwd: tempDir,
      encoding: "utf8",
    });
    assert.equal(run.status, 0, run.stderr || "Static route generator failed");

    for (const cat of categories) {
      const html = await readFile(path.join(tempDist, "templates", cat.slug, "index.html"), "utf8");
      assert.ok(html.includes(`<link rel="canonical" href="https://promplify.com/templates/${cat.slug}/" />`), `${cat.slug} canonical`);
      assert.ok(html.includes(`<h1>${cat.label.replaceAll("&", "&amp;")} Prompt Templates</h1>`), `${cat.slug} h1`);
      assert.match(html, /"@type": "CollectionPage"/);
      assert.match(html, /"@type": "BreadcrumbList"/);
    }
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});
