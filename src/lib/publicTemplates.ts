export type PublicPromptTemplate = {
  id: number;
  slug?: string | null;
  title: string;
  description?: string | null;
  system_prompt: string;
  user_prompt?: string | null;
  category: string;
  tags?: string[] | null;
  use_cases?: string[] | null;
  is_featured?: boolean | null;
  is_listed?: boolean | null;
  views?: number | null;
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

export const buildPublicTemplatesUrl = (supabaseUrl: string, queryValue: string, category = ""): string => {
  const baseUrl = supabaseUrl.replace(/\/+$/, "");
  const params = new URLSearchParams({
    select: "id,slug,title,description,system_prompt,user_prompt,category,tags,use_cases,is_featured,is_listed,created_at,updated_at",
    is_listed: "eq.true",
    order: "is_featured.desc,views.desc,id.desc",
  });

  const normalizedCategory = category.trim();
  if (normalizedCategory) {
    params.set("category", `eq.${normalizedCategory}`);
  }

  const normalizedQuery = queryValue.trim();
  if (normalizedQuery) {
    params.set(
      "or",
      `(title.ilike.%${normalizedQuery}%,description.ilike.%${normalizedQuery}%,system_prompt.ilike.%${normalizedQuery}%,category.ilike.%${normalizedQuery}%)`
    );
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
  },
  category = ""
): Promise<PublicPromptTemplate[]> => {
  if (!env.url || !env.key) {
    throw new Error("Supabase configuration is missing");
  }

  const response = await fetchImpl(buildPublicTemplatesUrl(env.url, queryValue, category), {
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
