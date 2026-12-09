import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { CANONICAL_CATEGORIES as EDGE_CATEGORIES } from "../functions/_lib/seoEdge.ts";
import { CANONICAL_CATEGORIES as SEED_CATEGORIES } from "../scripts/seed-curated-templates.mjs";
import { TEMPLATE_CATEGORIES, getTemplateCategoryByName, getTemplateCategoryBySlug } from "../src/lib/templateCategories.ts";

const appTsx = await readFile(new URL("../src/App.tsx", import.meta.url), "utf8");
const templatesPage = await readFile(new URL("../src/pages/Templates.tsx", import.meta.url), "utf8");

test("keeps the templates page focused on template browsing", () => {
  assert.match(templatesPage, /const templateQuickFilters = \["ChatGPT", "Claude", "Marketing", "Writing", "Coding", "Workflow"\]/);

  for (const removedSection of [
    "templateUseCases",
    "workflowLinks",
    "longTailSearches",
    "faqItems",
    "Popular prompt template searches",
    "Find the right prompt template faster",
    "Prompt Template FAQ",
  ]) {
    assert.doesNotMatch(templatesPage, new RegExp(removedSection));
  }
});

test("aligns canonical 8 template categories across UI, edge SEO middleware, and curated seed script", () => {
  const expectedSlugs = ["coding", "writing", "marketing", "research", "data-sql", "product", "support", "workflows"];
  const expectedNames = ["Coding", "Writing", "Marketing", "Research", "Data & SQL", "Product", "Support", "Workflows"];

  assert.deepEqual(
    TEMPLATE_CATEGORIES.map((c) => c.slug),
    expectedSlugs
  );
  assert.deepEqual(
    TEMPLATE_CATEGORIES.map((c) => c.name),
    expectedNames
  );
  assert.deepEqual(
    EDGE_CATEGORIES.map((c) => c.slug),
    expectedSlugs
  );
  assert.deepEqual(
    EDGE_CATEGORIES.map((c) => c.name),
    expectedNames
  );
  assert.deepEqual([...SEED_CATEGORIES], expectedNames);

  assert.equal(getTemplateCategoryBySlug("DATA-SQL")?.name, "Data & SQL");
  assert.equal(getTemplateCategoryByName("data & sql")?.slug, "data-sql");
  assert.equal(getTemplateCategoryBySlug("non-existent"), undefined);
});

test("Templates route and page support /templates/:category/ filtering", () => {
  assert.match(appTsx, /<Route path="\/templates\/:category" element=\{<Templates \/>\} \/>/);
  assert.match(appTsx, /<Route path="\/templates\/:category\/" element=\{<Templates \/>\} \/>/);
  assert.match(templatesPage, /useParams<\{\s*category\?: string\s*\}>\(\)/);
  assert.match(templatesPage, /getTemplateCategoryBySlug\(category\)/);
  assert.match(templatesPage, /isUnknownCategory/);
  assert.match(templatesPage, /TEMPLATE_CATEGORIES\.map/);
});
