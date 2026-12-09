import { substitutePromptVariables } from "./promptVariables.ts";

export const MAX_LAUNCH_URL_LENGTH = 2000;

export type AiPlatformId = "chatgpt" | "claude" | "gemini" | "perplexity";

export interface AiPlatformDefinition {
  id: AiPlatformId;
  name: string;
  baseUrl: string;
  queryUrlPrefix: string | null;
  alwaysCopiesToClipboard: boolean;
}

export const AI_PLATFORMS: readonly AiPlatformDefinition[] = [
  {
    id: "chatgpt",
    name: "ChatGPT",
    baseUrl: "https://chatgpt.com/",
    queryUrlPrefix: "https://chatgpt.com/?q=",
    alwaysCopiesToClipboard: false,
  },
  {
    id: "claude",
    name: "Claude",
    baseUrl: "https://claude.ai/new",
    queryUrlPrefix: "https://claude.ai/new?q=",
    alwaysCopiesToClipboard: false,
  },
  {
    id: "gemini",
    name: "Gemini",
    baseUrl: "https://gemini.google.com/app",
    queryUrlPrefix: null,
    alwaysCopiesToClipboard: true,
  },
  {
    id: "perplexity",
    name: "Perplexity",
    baseUrl: "https://perplexity.ai/",
    queryUrlPrefix: "https://perplexity.ai/search?q=",
    alwaysCopiesToClipboard: false,
  },
] as const;

export interface AiPlatformLaunchTarget {
  platform: AiPlatformDefinition;
  url: string;
  requiresClipboardCopy: boolean;
  isFallback: boolean;
}

export type AiLaunchToastCallback = (type: "info" | "error", message: string) => void;

export function getAiPlatform(platformId: AiPlatformId): AiPlatformDefinition {
  const platform = AI_PLATFORMS.find((item) => item.id === platformId);
  if (!platform) {
    throw new Error(`Unsupported AI platform: ${platformId}`);
  }
  return platform;
}

/**
 * Composes a launch-ready prompt string from system and user prompt fields,
 * substituting any filled `{{variable}}` placeholders without truncating content.
 */
export function composePromptLaunchText(
  systemPrompt?: string | null,
  userPrompt?: string | null,
  variableValues: Record<string, string | undefined> = {}
): string {
  const filledSystem = substitutePromptVariables(systemPrompt || "", variableValues);
  const filledUser = substitutePromptVariables(userPrompt || "", variableValues);

  const hasSystem = filledSystem.trim().length > 0;
  const hasUser = filledUser.trim().length > 0;

  if (hasSystem && hasUser) {
    return `${filledSystem}\n\n${filledUser}`;
  }
  if (hasSystem) {
    return filledSystem;
  }
  if (hasUser) {
    return filledUser;
  }
  return "";
}

/**
 * Builds the launch target URL and clipboard-fallback behavior for an AI platform.
 * Never truncates the prompt text.
 */
export function buildAiPlatformLaunchTarget(platformId: AiPlatformId, text: string): AiPlatformLaunchTarget {
  const platform = getAiPlatform(platformId);

  if (platform.alwaysCopiesToClipboard || !platform.queryUrlPrefix) {
    return {
      platform,
      url: platform.baseUrl,
      requiresClipboardCopy: true,
      isFallback: false,
    };
  }

  const candidateUrl = `${platform.queryUrlPrefix}${encodeURIComponent(text)}`;
  if (candidateUrl.length <= MAX_LAUNCH_URL_LENGTH) {
    return {
      platform,
      url: candidateUrl,
      requiresClipboardCopy: false,
      isFallback: false,
    };
  }

  return {
    platform,
    url: platform.baseUrl,
    requiresClipboardCopy: true,
    isFallback: true,
  };
}

/**
 * Launches a prompt in the selected AI platform without truncating content.
 * Copies the full prompt to the clipboard when required (Gemini or >2000-char URLs)
 * and notifies via `onToast` before opening the platform in a new tab.
 */
export async function launchPromptInAiPlatform(platformId: AiPlatformId, text: string, onToast?: AiLaunchToastCallback): Promise<AiPlatformLaunchTarget> {
  const target = buildAiPlatformLaunchTarget(platformId, text);

  if (!text.trim()) {
    onToast?.("error", "Enter a prompt first");
    return target;
  }

  if (target.requiresClipboardCopy) {
    let copied = false;
    if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (copied) {
      onToast?.("info", `Prompt copied to clipboard — press ⌘V / Ctrl+V in ${target.platform.name} to paste.`);
    } else {
      onToast?.("error", `Unable to access clipboard — copy the prompt manually and press ⌘V / Ctrl+V in ${target.platform.name}.`);
    }
  }

  if (typeof window !== "undefined" && typeof window.open === "function") {
    window.open(target.url, "_blank", "noopener,noreferrer");
  }

  return target;
}
