let tokenizerModulePromise: Promise<typeof import("gpt-tokenizer/model/gpt-4")> | null = null;

const CJK_CHAR_PATTERN = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uac00-\ud7af]/g;

/**
 * Lightweight, zero-dependency token estimate for template browsing surfaces.
 * Avoids downloading the ~1 MB BPE vocabulary bundle until exact counting is needed.
 */
export const estimateTokenCount = (text: string): number => {
  const normalized = text.trim();
  if (!normalized) {
    return 0;
  }

  const cjkMatches = normalized.match(CJK_CHAR_PATTERN);
  const cjkCount = cjkMatches ? cjkMatches.length : 0;
  const nonCjkCount = normalized.length - cjkCount;

  return Math.max(1, Math.ceil(nonCjkCount / 4 + cjkCount / 1.5));
};

/**
 * Computes an exact GPT-4 token count by lazily loading gpt-tokenizer on demand.
 */
export const countTokensExact = async (text: string): Promise<number> => {
  if (!text) {
    return 0;
  }

  if (!tokenizerModulePromise) {
    tokenizerModulePromise = import("gpt-tokenizer/model/gpt-4");
  }

  const { countTokens } = await tokenizerModulePromise;
  return countTokens(text);
};
