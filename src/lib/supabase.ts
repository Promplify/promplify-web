import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl) {
  throw new Error("VITE_SUPABASE_URL is not set. Please add it to your .env file.");
}
if (!supabasePublishableKey) {
  throw new Error("VITE_SUPABASE_PUBLISHABLE_KEY is not set. Please add it to your .env file.");
}

const RECOVERY_LATCH_KEY = "promplify.password_recovery";
let inMemoryRecoveryLatch = false;

const detectRecoveryUrlInBrowser = (): boolean => {
  if (typeof window === "undefined") return false;
  try {
    if (!window.location.pathname.startsWith("/reset-password")) {
      return false;
    }
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const searchParams = new URLSearchParams(window.location.search);
    return (
      hashParams.get("type") === "recovery" ||
      hashParams.has("access_token") ||
      searchParams.get("type") === "recovery" ||
      searchParams.has("code") ||
      searchParams.has("token")
    );
  } catch {
    return false;
  }
};

const setRecoveryLatch = () => {
  inMemoryRecoveryLatch = true;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(RECOVERY_LATCH_KEY, "1");
  } catch {
    // Ignore storage failures in restricted contexts; in-memory latch remains active.
  }
};

export const hasRecoveryLatch = (): boolean => {
  if (inMemoryRecoveryLatch) return true;
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(RECOVERY_LATCH_KEY) === "1";
  } catch {
    return false;
  }
};

export const clearRecoveryLatch = (): void => {
  inMemoryRecoveryLatch = false;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(RECOVERY_LATCH_KEY);
  } catch {
    // Ignore storage failures.
  }
};

export const consumeRecoveryLatch = (): boolean => {
  const latched = hasRecoveryLatch();
  clearRecoveryLatch();
  return latched;
};

// Latch recovery markers synchronously before GoTrueClient._initialize() clears URL hash/code.
if (detectRecoveryUrlInBrowser()) {
  setRecoveryLatch();
}

// Create a client with optimized configurations
const client = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
  global: {
    headers: {
      "Cache-Control": "no-cache",
    },
  },
  db: {
    schema: "public",
  },
});

if (typeof window !== "undefined") {
  client.auth.onAuthStateChange((event) => {
    if (event === "PASSWORD_RECOVERY") {
      setRecoveryLatch();
    } else if (event === "SIGNED_OUT") {
      clearRecoveryLatch();
    }
  });
}

// Disable realtime subscriptions
client.realtime.disconnect();
client.realtime.removeAllChannels();

export const supabase = client;
export { supabaseUrl };
