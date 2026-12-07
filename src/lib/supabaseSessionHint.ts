const SUPABASE_AUTH_STORAGE_KEY_PATTERN = /^sb-.+-auth-token/;
const SUPABASE_AUTH_COOKIE_PATTERN = /(?:^|;\s*)sb-[^=]*-auth-token/;
const AUTH_URL_PARAM_PATTERN = /(?:^|[?#&])(?:access_token|refresh_token|code|token_hash)=/;

type StorageLike = Pick<Storage, "length" | "key" | "getItem">;

/**
 * Returns true when browser storage, cookies, or URL parameters indicate
 * a persisted or in-flight Supabase session. Anonymous landing visitors
 * return false so the Supabase SDK can stay off the critical path.
 */
export const hasPotentialSupabaseSession = (
  storage: StorageLike | null | undefined = typeof window !== "undefined" ? window.localStorage : null,
  cookieString: string = typeof document !== "undefined" ? document.cookie : "",
  locationQueryAndHash: string = typeof window !== "undefined" ? `${window.location.search}${window.location.hash}` : ""
): boolean => {
  if (AUTH_URL_PARAM_PATTERN.test(locationQueryAndHash)) {
    return true;
  }

  if (cookieString && SUPABASE_AUTH_COOKIE_PATTERN.test(cookieString)) {
    return true;
  }

  if (!storage) {
    return false;
  }

  try {
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (!key || !SUPABASE_AUTH_STORAGE_KEY_PATTERN.test(key)) {
        continue;
      }

      const value = storage.getItem(key);
      if (value && value !== "null" && value !== "{}") {
        return true;
      }
    }
  } catch {
    // Fall back to loading Supabase when storage access is restricted.
    return true;
  }

  return false;
};
