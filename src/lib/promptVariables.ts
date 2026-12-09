const VARIABLE_PLACEHOLDER_REGEX = /\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g;

/**
 * Extracts unique `{{variable}}` placeholder names across one or more prompt texts
 * in order of first appearance, trimming inner whitespace.
 */
export function extractPromptVariables(...texts: Array<string | null | undefined>): string[] {
  const seen = new Set<string>();
  const variables: string[] = [];

  for (const text of texts) {
    if (!text) continue;

    VARIABLE_PLACEHOLDER_REGEX.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = VARIABLE_PLACEHOLDER_REGEX.exec(text)) !== null) {
      const name = match[1]?.trim();
      if (!name || seen.has(name)) continue;
      seen.add(name);
      variables.push(name);
    }
  }

  return variables;
}

/**
 * Substitutes `{{variable}}` placeholders using non-empty entries in `values`.
 * Leaves placeholders intact when their value is missing or empty.
 */
export function substitutePromptVariables(text: string, values: Record<string, string | undefined>): string {
  if (!text) return "";

  return text.replace(VARIABLE_PLACEHOLDER_REGEX, (match, rawName: string) => {
    const name = rawName.trim();
    if (!Object.prototype.hasOwnProperty.call(values, name)) {
      return match;
    }
    const value = values[name];
    return typeof value === "string" && value.length > 0 ? value : match;
  });
}
