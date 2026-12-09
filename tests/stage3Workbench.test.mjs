import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { test } from "node:test";
import vm from "node:vm";
import ts from "typescript";

const require = createRequire(import.meta.url);

const promptServiceSource = await readFile(new URL("../src/services/promptService.ts", import.meta.url), "utf8");
const promptListSource = await readFile(new URL("../src/components/dashboard/PromptList.tsx", import.meta.url), "utf8");
const settingsSource = await readFile(new URL("../src/pages/dashboard/Settings.tsx", import.meta.url), "utf8");
const profileSource = await readFile(new URL("../src/pages/Profile.tsx", import.meta.url), "utf8");
const resetPasswordSource = await readFile(new URL("../src/pages/ResetPassword.tsx", import.meta.url), "utf8");
const dashboardHeaderSource = await readFile(new URL("../src/components/dashboard/DashboardHeader.tsx", import.meta.url), "utf8");
const supabaseLibSource = await readFile(new URL("../src/lib/supabase.ts", import.meta.url), "utf8");
const dashboardSource = await readFile(new URL("../src/pages/Dashboard.tsx", import.meta.url), "utf8");
const promptEditorSource = await readFile(new URL("../src/components/dashboard/PromptEditor.tsx", import.meta.url), "utf8");

const loadPromptService = (rpcResult) => {
  const { outputText } = ts.transpileModule(promptServiceSource, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const rpcCalls = [];
  const modules = {
    "@/lib/promptTags": { getRelatedTag: (v) => v },
    "@/lib/supabase": {
      supabaseUrl: "https://example.supabase.co",
      supabase: {
        auth: {
          getSession: async () => ({
            data: { session: { user: { id: "user-1" }, access_token: "test-access-token" } },
          }),
        },
        rpc: async (name, args) => {
          rpcCalls.push({ name, args });
          return rpcResult;
        },
      },
    },
  };
  const exports = {};
  vm.runInNewContext(outputText, {
    exports,
    require: (name) => modules[name] ?? require(name),
    fetch: globalThis.fetch,
    console,
    setTimeout,
    Math,
    Date,
    Error,
    Response,
    Promise,
  });
  return { exports, rpcCalls };
};

test("promptService does not retry 4xx responses on optimizeSystemPrompt and exposes deleteOwnAccount", async () => {
  const originalFetch = globalThis.fetch;
  let fetchCalls = 0;
  globalThis.fetch = async () => {
    fetchCalls += 1;
    return Response.json(
      {
        error: "Daily AI Optimize limit reached (20/day).",
        code: "daily_limit_exceeded",
        reset_at: "2026-12-10T00:00:00Z",
      },
      { status: 429 }
    );
  };

  try {
    const { exports, rpcCalls } = loadPromptService({ data: true, error: null });
    assert.equal(typeof exports.deleteOwnAccount, "function");

    await assert.rejects(
      () => exports.optimizeSystemPrompt("You are a helpful reviewer."),
      (error) => error.name === "NonRetryableOptimizeError" && error.status === 429 && error.code === "daily_limit_exceeded"
    );
    assert.equal(fetchCalls, 1, "4xx optimize responses must fail immediately without retrying");

    const deleted = await exports.deleteOwnAccount();
    assert.equal(deleted, true);
    assert.deepEqual(rpcCalls, [{ name: "delete_own_account", args: undefined }]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("PromptList searches system_prompt, user_prompt, and prompt_tags and includes Favorites filtering", () => {
  assert.match(promptListSource, /prompt\.system_prompt\?\.toLowerCase\(\)\.includes\(normalizedQuery\)/);
  assert.match(promptListSource, /prompt\.user_prompt\?\.toLowerCase\(\)\.includes\(normalizedQuery\)/);
  assert.match(promptListSource, /prompt\.prompt_tags\?\.some\(\(pt\) => pt\.tags\?\.name\?\.toLowerCase\(\)\.includes\(normalizedQuery\)\)/);
  assert.match(promptListSource, /showFavoritesOnly && !prompt\.is_favorite/);
  assert.match(promptListSource, /aria-label="Filter by favorite status"/);
  assert.match(promptListSource, /Favorites/);
});

test("Settings covers Profile, API Tokens, Import & Export, and Danger Zone without fixed-header overlap, and Profile redirects", () => {
  assert.match(settingsSource, /type SettingsTab = "profile" \| "tokens" \| "import-export" \| "danger"/);
  assert.match(settingsSource, /<TabsTrigger[\s\S]*?value="profile"[\s\S]*?Profile/);
  assert.match(settingsSource, /<TabsTrigger[\s\S]*?value="tokens"[\s\S]*?API Tokens/);
  assert.match(settingsSource, /<TabsTrigger[\s\S]*?value="import-export"[\s\S]*?Import &amp; Export/);
  assert.match(settingsSource, /<TabsTrigger[\s\S]*?value="danger"[\s\S]*?Danger Zone/);
  assert.match(settingsSource, /deleteOwnAccount/);
  assert.match(settingsSource, /deleteConfirmation\.trim\(\) !== "DELETE"/);
  // Sticky header uses normal document flow; main avoids legacy fixed-header top-offset hacks and aligns to the max-w-7xl rail
  assert.match(settingsSource, /<Navigation \/>\s*<main className="flex-1 w-full">[\s\S]*?<div className="max-w-7xl mx-auto px-4 sm:px-7/);

  assert.match(profileSource, /<Navigate to="\/settings\?tab=profile" replace \/>/);
});

test("ResetPassword verifies recovery via PASSWORD_RECOVERY, getSession(), and exchangeCodeForSession rather than trusting token params alone", () => {
  assert.doesNotMatch(resetPasswordSource, /const hasResetToken = searchParams\.has\("token"\)/);
  assert.match(resetPasswordSource, /event === "PASSWORD_RECOVERY"/);
  assert.match(resetPasswordSource, /supabase\.auth\.getSession\(\)/);
  assert.match(resetPasswordSource, /supabase\.auth\.exchangeCodeForSession\(pkceCode\)/);
  assert.match(resetPasswordSource, /if \(!hasRecoverySession\)/);
});

test("DashboardHeader uses light sticky styling without white wordmark or Product Hunt remnants", () => {
  assert.match(dashboardHeaderSource, /<header className="sticky top-0 z-50 w-full bg-white\/95 backdrop-blur-md border-b border-zinc-200">/);
  assert.doesNotMatch(dashboardHeaderSource, /max-w-7xl/);
  assert.doesNotMatch(dashboardHeaderSource, /wordmarkClassName="text-white"/);
  assert.doesNotMatch(dashboardHeaderSource, /product\s*hunt|producthunt|bg-black|bg-slate-900|bg-gray-900/i);
});

test("supabase recovery latch and ResetPassword detect recovery sessions even after URL scrubbing", () => {
  assert.match(supabaseLibSource, /export const hasRecoveryLatch\s*=/);
  assert.match(supabaseLibSource, /export const consumeRecoveryLatch\s*=/);
  assert.match(supabaseLibSource, /export const clearRecoveryLatch\s*=/);
  assert.match(supabaseLibSource, /if \(detectRecoveryUrlInBrowser\(\)\)\s*\{\s*setRecoveryLatch\(\);\s*\}/);
  assert.match(supabaseLibSource, /client\.auth\.onAuthStateChange\(\(event\) => \{\s*if \(event === "PASSWORD_RECOVERY"\) \{\s*setRecoveryLatch\(\);/);

  assert.match(resetPasswordSource, /hasRecoveryLatch\(\)/);
  assert.match(resetPasswordSource, /hasRecoveryAmrClaim/);
  assert.doesNotMatch(resetPasswordSource, /if \(!hasRecoveryParams && !urlError\)\s*\{\s*return;\s*\}/);
  assert.match(resetPasswordSource, /const detectRecoverySession = async \(\) => \{[\s\S]*?supabase\.auth\.getSession\(\)/);
});

test("Dashboard resets dirty PromptEditor on discard and PromptEditor safely resets loading and restores nullable versions", () => {
  assert.match(dashboardSource, /const handleConfirmDiscard = \(\) => \{[\s\S]*?setEditorResetKey\(\(prev\) => prev \+ 1\)/);
  assert.match(dashboardSource, /<PromptEditor[\s\S]*?resetKey=\{editorResetKey\}/);

  assert.match(promptEditorSource, /if \(!promptId\) \{[\s\S]*?setIsLoading\(false\)/);
  assert.match(promptEditorSource, /if \(promptId === "new"\) \{[\s\S]*?setIsLoading\(false\)/);
  assert.match(promptEditorSource, /\}, \[promptId, resetKey\]\);/);
  assert.match(
    promptEditorSource,
    /const restoreVersion = \(version: PromptVersion\) => \{[\s\S]*?content: version\.content \?\? ""[\s\S]*?system_prompt: version\.system_prompt \?\? ""[\s\S]*?user_prompt: version\.user_prompt \?\? ""/
  );
});
