import assert from "node:assert/strict";
import { test } from "node:test";
import { AI_PLATFORMS, MAX_LAUNCH_URL_LENGTH, buildAiPlatformLaunchTarget, composePromptLaunchText, launchPromptInAiPlatform } from "../src/lib/aiPlatforms.ts";

test("composePromptLaunchText substitutes variables and formats system and user prompts cleanly", () => {
  const composed = composePromptLaunchText("Review {{language}} code for {{ service }}.", "Check PR {{pr_id}} and {{missing}}.", {
    language: "TypeScript",
    service: "billing-worker",
    pr_id: "#42",
  });

  assert.equal(composed, "Review TypeScript code for billing-worker.\n\nCheck PR #42 and {{missing}}.");
  assert.equal(composePromptLaunchText("Only system {{lang}}", "", { lang: "Rust" }), "Only system Rust");
  assert.equal(composePromptLaunchText("", "Only user {{lang}}", { lang: "Go" }), "Only user Go");
  assert.equal(composePromptLaunchText("   ", ""), "");
});

test("buildAiPlatformLaunchTarget builds direct query URLs for <= 2000 chars and always uses clipboard for Gemini", () => {
  assert.equal(MAX_LAUNCH_URL_LENGTH, 2000);
  assert.deepEqual(
    AI_PLATFORMS.map((p) => p.id),
    ["chatgpt", "claude", "gemini", "perplexity"]
  );

  const shortPrompt = "Summarize this TypeScript diff.";
  for (const [platformId, prefix] of [
    ["chatgpt", "https://chatgpt.com/?q="],
    ["claude", "https://claude.ai/new?q="],
    ["perplexity", "https://perplexity.ai/search?q="],
  ]) {
    const target = buildAiPlatformLaunchTarget(platformId, shortPrompt);
    assert.equal(target.url, `${prefix}${encodeURIComponent(shortPrompt)}`);
    assert.equal(target.requiresClipboardCopy, false);
    assert.equal(target.isFallback, false);
  }

  const geminiTarget = buildAiPlatformLaunchTarget("gemini", shortPrompt);
  assert.equal(geminiTarget.url, "https://gemini.google.com/app");
  assert.equal(geminiTarget.requiresClipboardCopy, true);
  assert.equal(geminiTarget.isFallback, false);

  const longPrompt = "x".repeat(2200);
  for (const [platformId, baseUrl] of [
    ["chatgpt", "https://chatgpt.com/"],
    ["claude", "https://claude.ai/new"],
    ["perplexity", "https://perplexity.ai/"],
  ]) {
    const fallbackTarget = buildAiPlatformLaunchTarget(platformId, longPrompt);
    assert.equal(fallbackTarget.url, baseUrl);
    assert.equal(fallbackTarget.requiresClipboardCopy, true);
    assert.equal(fallbackTarget.isFallback, true);
  }
});

test("launchPromptInAiPlatform copies full text without truncation, notifies with shortcut, and opens with noopener,noreferrer", async () => {
  const originalWindow = globalThis.window;
  const originalNavigator = globalThis.navigator;

  const copiedTexts = [];
  const openedWindows = [];
  const toasts = [];

  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: {
      clipboard: {
        writeText: async (text) => {
          copiedTexts.push(text);
        },
      },
    },
  });

  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      open: (url, target, features) => {
        openedWindows.push({ url, target, features });
      },
    },
  });

  try {
    // 1. Short ChatGPT launch -> direct query URL, no clipboard needed
    await launchPromptInAiPlatform("chatgpt", "Explain RLS", (type, message) => toasts.push({ type, message }));
    assert.equal(copiedTexts.length, 0);
    assert.deepEqual(openedWindows.at(-1), {
      url: "https://chatgpt.com/?q=Explain%20RLS",
      target: "_blank",
      features: "noopener,noreferrer",
    });

    // 2. Long Claude launch (>2000 chars) -> copies full non-truncated prompt + toast + base URL
    const longPrompt = "A".repeat(2500);
    await launchPromptInAiPlatform("claude", longPrompt, (type, message) => toasts.push({ type, message }));
    assert.equal(copiedTexts.at(-1), longPrompt);
    assert.equal(copiedTexts.at(-1).length, 2500);
    assert.equal(toasts.at(-1)?.type, "info");
    assert.match(toasts.at(-1)?.message || "", /⌘V \/ Ctrl\+V in Claude/);
    assert.deepEqual(openedWindows.at(-1), {
      url: "https://claude.ai/new",
      target: "_blank",
      features: "noopener,noreferrer",
    });

    // 3. Gemini launch (even short) -> ALWAYS copies full text + opens gemini.google.com/app
    await launchPromptInAiPlatform("gemini", "Short Gemini prompt", (type, message) => toasts.push({ type, message }));
    assert.equal(copiedTexts.at(-1), "Short Gemini prompt");
    assert.equal(toasts.at(-1)?.type, "info");
    assert.match(toasts.at(-1)?.message || "", /⌘V \/ Ctrl\+V in Gemini/);
    assert.deepEqual(openedWindows.at(-1), {
      url: "https://gemini.google.com/app",
      target: "_blank",
      features: "noopener,noreferrer",
    });

    // 4. Empty prompt -> error toast, no window.open
    const openCountBefore = openedWindows.length;
    await launchPromptInAiPlatform("perplexity", "   ", (type, message) => toasts.push({ type, message }));
    assert.equal(toasts.at(-1)?.type, "error");
    assert.equal(toasts.at(-1)?.message, "Enter a prompt first");
    assert.equal(openedWindows.length, openCountBefore);
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else Object.defineProperty(globalThis, "window", { configurable: true, value: originalWindow });

    if (originalNavigator === undefined) delete globalThis.navigator;
    else Object.defineProperty(globalThis, "navigator", { configurable: true, value: originalNavigator });
  }
});
