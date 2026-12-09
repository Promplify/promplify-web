import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ALLOWED_UTM_KEYS,
  MAX_UTM_VALUE_LENGTH,
  UTM_STORAGE_KEY,
  captureUtmFromLocation,
  extractUtmFromSearch,
  getStoredUtmMetadata,
  sanitizeUtmMetadata,
} from "../src/lib/utmAttribution.ts";

const createMemoryStorage = (initial = {}) => {
  const store = new Map(Object.entries(initial));
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => {
      store.set(key, String(value));
    },
    dump: () => Object.fromEntries(store.entries()),
  };
};

test("extractUtmFromSearch extracts allowed UTM keys, ignores PII keys, trims, and caps at 128 chars", () => {
  assert.deepEqual([...ALLOWED_UTM_KEYS], ["utm_source", "utm_medium", "utm_campaign"]);
  assert.equal(MAX_UTM_VALUE_LENGTH, 128);

  const longCampaign = "c".repeat(200);
  const extracted = extractUtmFromSearch(
    `?utm_source=%20github%20&utm_medium=social&utm_campaign=${longCampaign}&email=user@example.com&token=secret-jwt&utm_term=ignored&code=pkce`
  );

  assert.deepEqual(extracted, {
    utm_source: "github",
    utm_medium: "social",
    utm_campaign: "c".repeat(128),
  });
  assert.equal(Object.prototype.hasOwnProperty.call(extracted, "email"), false);
  assert.equal(Object.prototype.hasOwnProperty.call(extracted, "token"), false);
  assert.equal(Object.prototype.hasOwnProperty.call(extracted, "utm_term"), false);
  assert.deepEqual(extractUtmFromSearch("?utm_source=%20%20&email=a@b.com"), {});
  assert.deepEqual(extractUtmFromSearch(""), {});
});

test("captureUtmFromLocation and getStoredUtmMetadata persist across sessionStorage/localStorage and sanitize stored data", () => {
  const sessionStorage = createMemoryStorage();
  const localStorage = createMemoryStorage();

  const captured = captureUtmFromLocation("?utm_source=producthunt&utm_medium=referral&utm_campaign=v2-launch&email=leak@example.com", {
    sessionStorage,
    localStorage,
  });

  assert.deepEqual(captured, {
    utm_source: "producthunt",
    utm_medium: "referral",
    utm_campaign: "v2-launch",
  });
  assert.equal(sessionStorage.getItem(UTM_STORAGE_KEY), JSON.stringify(captured));
  assert.equal(localStorage.getItem(UTM_STORAGE_KEY), JSON.stringify(captured));
  assert.deepEqual(getStoredUtmMetadata({ sessionStorage, localStorage }), captured);

  // Empty search does not overwrite previously captured attribution
  assert.deepEqual(captureUtmFromLocation("?page=2", { sessionStorage, localStorage }), {});
  assert.deepEqual(getStoredUtmMetadata({ sessionStorage, localStorage }), captured);

  // Falls back to localStorage when sessionStorage is empty, and strips any polluted PII keys
  const emptySession = createMemoryStorage();
  const pollutedLocal = createMemoryStorage({
    [UTM_STORAGE_KEY]: JSON.stringify({
      utm_source: "  newsletter  ",
      utm_campaign: "a".repeat(160),
      email: "pii@example.com",
      token: "tok",
    }),
  });
  assert.deepEqual(getStoredUtmMetadata({ sessionStorage: emptySession, localStorage: pollutedLocal }), {
    utm_source: "newsletter",
    utm_campaign: "a".repeat(128),
  });
});

test("captureUtmFromLocation and getStoredUtmMetadata handle blocked or throwing storage gracefully", () => {
  const throwingStorage = {
    getItem: () => {
      throw new Error("SecurityError: storage disabled");
    },
    setItem: () => {
      throw new Error("QuotaExceededError");
    },
  };

  const result = captureUtmFromLocation("?utm_source=docs&utm_campaign=launch", {
    sessionStorage: throwingStorage,
    localStorage: throwingStorage,
  });
  assert.deepEqual(result, { utm_source: "docs", utm_campaign: "launch" });

  assert.deepEqual(getStoredUtmMetadata({ sessionStorage: throwingStorage, localStorage: throwingStorage }), {});
  assert.deepEqual(getStoredUtmMetadata({ sessionStorage: null, localStorage: null }), {});
  assert.deepEqual(sanitizeUtmMetadata(["utm_source"]), {});
  assert.deepEqual(sanitizeUtmMetadata({ utm_source: 123, utm_medium: "   " }), {});
});

test("extractUtmFromSearch handles multi-byte emojis at the 128-code-point boundary and strips control characters", () => {
  const boundaryEmoji = `${"a".repeat(127)}🚀`;
  const overflowEmoji = `${"a".repeat(127)}🚀extra`;
  const controlSource = encodeURIComponent("\u0000\u0001git\u0007\u001fhub\u007f");
  const extracted = extractUtmFromSearch(
    `?utm_source=${controlSource}&utm_medium=${encodeURIComponent(overflowEmoji)}&utm_campaign=${encodeURIComponent(boundaryEmoji)}`
  );

  assert.equal(extracted.utm_source, "github");
  assert.equal(extracted.utm_medium, boundaryEmoji);
  assert.equal(extracted.utm_campaign, boundaryEmoji);
  assert.equal(Array.from(extracted.utm_medium).length, 128);
  assert.equal(Array.from(extracted.utm_campaign).length, 128);
  assert.equal(extracted.utm_medium.isWellFormed(), true);
  assert.equal(extracted.utm_campaign.isWellFormed(), true);

  assert.deepEqual(extractUtmFromSearch(`?utm_source=${encodeURIComponent("\u0000\u000a\u001f\u007f")}`), {});
});

test("sanitizeUtmMetadata strips lone surrogates and control characters on storage readback", () => {
  const direct = sanitizeUtmMetadata({
    utm_source: "\u0000prod\uD800uct\u001fhunt\uDFFF\u007f",
    utm_medium: "social🚀\uD83D",
    utm_campaign: "\u0000\uDFFF\uD800\u007f",
  });

  assert.deepEqual(direct, {
    utm_source: "producthunt",
    utm_medium: "social🚀",
  });
  assert.equal(direct.utm_source.isWellFormed(), true);
  assert.equal(direct.utm_medium.isWellFormed(), true);

  const localStorage = createMemoryStorage({
    [UTM_STORAGE_KEY]: JSON.stringify({
      utm_source: "\u0000news\uD800letter\u007f",
      utm_medium: "broadcast\uDFFF\u001b",
      utm_campaign: `${"a".repeat(127)}🚀`,
    }),
  });
  const stored = getStoredUtmMetadata({
    sessionStorage: createMemoryStorage(),
    localStorage,
  });

  assert.deepEqual(stored, {
    utm_source: "newsletter",
    utm_medium: "broadcast",
    utm_campaign: `${"a".repeat(127)}🚀`,
  });
  assert.equal(stored.utm_campaign.isWellFormed(), true);
  assert.equal(Array.from(stored.utm_campaign).length, 128);
});
