export type PublicPromptTemplate = {
  id: number;
  title: string;
  system_prompt: string;
  category: string;
  created_at: string;
  updated_at: string;
};

const isOpaqueSupabaseKey = (key: string) => key.startsWith("sb_publishable_") || key.startsWith("sb_secret_");

export const buildPublicTemplatesHeaders = (apiKey: string, from: number, to: number): Record<string, string> => {
  const headers: Record<string, string> = {
    Accept: "application/json",
    apikey: apiKey,
    Range: `${from}-${to}`,
    "Range-Unit": "items",
  };

  if (!isOpaqueSupabaseKey(apiKey)) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  return headers;
};

export const buildPublicTemplatesUrl = (supabaseUrl: string, queryValue: string): string => {
  const baseUrl = supabaseUrl.replace(/\/+$/, "");
  const params = new URLSearchParams({
    select: "id,title,system_prompt,category,created_at,updated_at",
    order: "created_at.desc",
  });

  if (queryValue) {
    params.set("or", `(title.ilike.%${queryValue}%,system_prompt.ilike.%${queryValue}%,category.ilike.%${queryValue}%)`);
  }

  return `${baseUrl}/rest/v1/prompt_template?${params.toString()}`;
};

export const fetchPublicPromptTemplates = async (
  from: number,
  to: number,
  queryValue: string,
  fetchImpl: typeof fetch = fetch,
  env: { url?: string; key?: string } = {
    url: import.meta.env.VITE_SUPABASE_URL,
    key: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY,
  }
): Promise<PublicPromptTemplate[]> => {
  if (!env.url || !env.key) {
    throw new Error("Supabase configuration is missing");
  }

  const response = await fetchImpl(buildPublicTemplatesUrl(env.url, queryValue), {
    method: "GET",
    headers: buildPublicTemplatesHeaders(env.key, from, to),
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch templates (${response.status})`);
  }

  const data = (await response.json()) as unknown;
  if (!Array.isArray(data)) {
    throw new Error("Unexpected templates response format");
  }

  return data as PublicPromptTemplate[];
};
