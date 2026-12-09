import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { test } from "node:test";
import vm from "node:vm";
import ts from "typescript";

const require = createRequire(import.meta.url);

const appTsx = await readFile(new URL("../src/App.tsx", import.meta.url), "utf8");
const changelogTsx = await readFile(new URL("../src/pages/Changelog.tsx", import.meta.url), "utf8");
const readmeMd = await readFile(new URL("../README.md", import.meta.url), "utf8");
const productAnalyticsSource = await readFile(new URL("../src/services/productAnalyticsService.ts", import.meta.url), "utf8");
const utmMigrationSql = await readFile(new URL("../supabase/migrations/20261209180000_add_utm_attribution_metadata.sql", import.meta.url), "utf8");

test("recordProductSession forwards p_metadata without PII and migration enforces UTM whitelist", async () => {
  const { outputText } = ts.transpileModule(productAnalyticsSource, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });

  const rpcCalls = [];
  const store = new Map();
  const windowStub = {
    localStorage: {
      getItem: (key) => (store.has(key) ? store.get(key) : null),
      setItem: (key, value) => store.set(key, String(value)),
    },
  };
  const modules = {
    "@/lib/supabase": {
      supabase: {
        rpc: async (name, args) => {
          rpcCalls.push({ name, args });
          return { error: null };
        },
      },
    },
  };

  const exports = {};
  vm.runInNewContext(outputText, {
    exports,
    require: (name) => modules[name] ?? require(name),
    window: windowStub,
    crypto: globalThis.crypto,
    Date,
    JSON,
    Number,
    Error,
  });

  await exports.recordProductSession({
    utm_source: "github",
    utm_medium: "readme",
    utm_campaign: "v2-launch",
  });
  await exports.recordProductSession();

  assert.equal(rpcCalls.length, 2);
  assert.equal(rpcCalls[0].name, "record_product_session");
  assert.match(rpcCalls[0].args.p_session_id, /^[0-9a-f-]{36}$/i);
  assert.deepEqual(JSON.parse(JSON.stringify(rpcCalls[0].args.p_metadata)), {
    utm_source: "github",
    utm_medium: "readme",
    utm_campaign: "v2-launch",
  });
  assert.deepEqual(JSON.parse(JSON.stringify(rpcCalls[1].args.p_metadata)), {});

  assert.match(utmMigrationSql, /CREATE OR REPLACE FUNCTION public\.record_product_session\(\s*p_session_id uuid,\s*p_metadata jsonb DEFAULT '\{\}'::jsonb/i);
  assert.match(utmMigrationSql, /SECURITY DEFINER\s+SET search_path = ''/);
  assert.match(utmMigrationSql, /'utm_source', v_utm_source,\s*'utm_medium', v_utm_medium,\s*'utm_campaign', v_utm_campaign/);
  assert.match(utmMigrationSql, /REVOKE ALL ON FUNCTION public\.record_product_session\(uuid, jsonb\) FROM PUBLIC, anon, authenticated/);
});

test("App.tsx captures UTM on mount/route changes without introducing static Supabase or analytics imports", () => {
  assert.match(appTsx, /import \{ captureUtmFromLocation \} from "\.\/lib\/utmAttribution";/);
  assert.match(appTsx, /captureUtmFromLocation\(search\)/);
  assert.doesNotMatch(appTsx, /^import\s+.*from\s+["']\.\/lib\/supabase["']/m);
  assert.doesNotMatch(appTsx, /^import\s+.*from\s+["']\.\/services\/productAnalyticsService["']/m);
});

test("Changelog.tsx includes the v2.0.0 release entry and README.md embeds valid v2 screenshots", async () => {
  assert.match(changelogTsx, /version:\s*"v2\.0\.0"/);
  assert.match(changelogTsx, /date:\s*"December 9, 2026"/);
  assert.match(changelogTsx, /Promplify v2:/);
  assert.match(changelogTsx, /mail\.promplify\.com/);

  assert.match(readmeMd, /docs\/images\/promplify-home-v2\.png/);
  assert.match(readmeMd, /docs\/images\/promplify-templates-v2\.png/);

  for (const imagePath of ["../docs/images/promplify-home-v2.png", "../docs/images/promplify-templates-v2.png"]) {
    const buf = await readFile(new URL(imagePath, import.meta.url));
    assert.ok(buf.length > 10000, `${imagePath} should be a non-empty PNG`);
    assert.equal(buf.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", `${imagePath} must have PNG header`);
  }
});
