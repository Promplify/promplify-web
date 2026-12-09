export const UTM_STORAGE_KEY = ["promplify", "utm", "v1"].join(".");
export const ALLOWED_UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign"] as const;
export const MAX_UTM_VALUE_LENGTH = 128;

export type UtmKey = (typeof ALLOWED_UTM_KEYS)[number];
export type UtmMetadata = Partial<Record<UtmKey, string>>;
export type StorageLike = Pick<Storage, "getItem" | "setItem">;

export interface UtmStorageTargets {
  localStorage?: StorageLike | null;
  sessionStorage?: StorageLike | null;
}

const stripControlAndLoneSurrogates = (value: string): string => {
  const chars: string[] = [];
  for (const ch of value) {
    const cp = ch.codePointAt(0);
    if (cp === undefined || cp <= 0x1f || cp === 0x7f || (cp >= 0xd800 && cp <= 0xdfff)) {
      continue;
    }
    chars.push(ch);
  }
  return chars.join("");
};

const sanitizeUtmValue = (raw: unknown): string | undefined => {
  if (typeof raw !== "string") {
    return undefined;
  }

  const trimmed = stripControlAndLoneSurrogates(raw).trim();
  if (!trimmed) {
    return undefined;
  }

  return Array.from(trimmed).slice(0, MAX_UTM_VALUE_LENGTH).join("");
};

export const sanitizeUtmMetadata = (raw: unknown): UtmMetadata => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }

  const record = raw as Record<string, unknown>;
  const sanitized: UtmMetadata = {};

  for (const key of ALLOWED_UTM_KEYS) {
    const clean = sanitizeUtmValue(record[key]);
    if (clean) {
      sanitized[key] = clean;
    }
  }

  return sanitized;
};

export const extractUtmFromSearch = (search: string): UtmMetadata => {
  if (!search || typeof search !== "string") {
    return {};
  }

  try {
    const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
    const extracted: UtmMetadata = {};

    for (const key of ALLOWED_UTM_KEYS) {
      const clean = sanitizeUtmValue(params.get(key));
      if (clean) {
        extracted[key] = clean;
      }
    }

    return extracted;
  } catch {
    return {};
  }
};

const resolveStorage = (getter: () => Storage): StorageLike | null => {
  try {
    return getter();
  } catch {
    return null;
  }
};

const getDefaultStorages = (): UtmStorageTargets => {
  if (typeof window === "undefined") {
    return {};
  }

  return {
    localStorage: resolveStorage(() => window.localStorage),
    sessionStorage: resolveStorage(() => window.sessionStorage),
  };
};

const writeStorageSafely = (storage: StorageLike | null | undefined, serialized: string) => {
  if (!storage) {
    return;
  }

  try {
    storage.setItem(UTM_STORAGE_KEY, serialized);
  } catch {
    // Ignore storage write errors in private browsing or restricted contexts.
  }
};

const readStorageSafely = (storage: StorageLike | null | undefined): UtmMetadata => {
  if (!storage) {
    return {};
  }

  try {
    const raw = storage.getItem(UTM_STORAGE_KEY);
    if (!raw) {
      return {};
    }

    return sanitizeUtmMetadata(JSON.parse(raw) as unknown);
  } catch {
    return {};
  }
};

export const captureUtmFromLocation = (
  search: string = typeof window !== "undefined" ? window.location.search : "",
  storages?: UtmStorageTargets
): UtmMetadata => {
  const extracted = extractUtmFromSearch(search);
  if (Object.keys(extracted).length === 0) {
    return {};
  }

  const targets = storages ?? getDefaultStorages();
  const serialized = JSON.stringify(extracted);
  writeStorageSafely(targets.sessionStorage, serialized);
  writeStorageSafely(targets.localStorage, serialized);

  return extracted;
};

export const getStoredUtmMetadata = (storages?: UtmStorageTargets): UtmMetadata => {
  const targets = storages ?? getDefaultStorages();
  const fromSession = readStorageSafely(targets.sessionStorage);
  if (Object.keys(fromSession).length > 0) {
    return fromSession;
  }

  return readStorageSafely(targets.localStorage);
};
