import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { installChunkLoadRecovery } from "./lib/chunkLoadRecovery";
import { resolveSentryDsn } from "./lib/sentryConfig";
import { shouldDropReactRemoveChildNoise } from "./lib/sentryNoise";

installChunkLoadRecovery();

createRoot(document.getElementById("root")!).render(<App />);

const sentryDsn = resolveSentryDsn(window.location.hostname, import.meta.env.VITE_SENTRY_DSN);

if (sentryDsn) {
  let sentryStarted = false;

  const initSentry = () => {
    if (sentryStarted) return;
    sentryStarted = true;
    window.removeEventListener("error", initSentry);
    window.removeEventListener("unhandledrejection", initSentry);

    void import("@sentry/react").then((Sentry) => {
      Sentry.init({
        dsn: sentryDsn,
        environment: import.meta.env.VITE_SENTRY_ENVIRONMENT || "production",
        release: import.meta.env.VITE_SENTRY_RELEASE || undefined,
        sendDefaultPii: false,
        integrations: [Sentry.browserTracingIntegration()],
        tracesSampleRate: 0.1,
        replaysSessionSampleRate: 0,
        replaysOnErrorSampleRate: 0,
        beforeSend(event, hint) {
          if (shouldDropReactRemoveChildNoise(event, hint)) {
            return null;
          }

          return event;
        },
      });
    });
  };

  window.addEventListener("error", initSentry, { once: true });
  window.addEventListener("unhandledrejection", initSentry, { once: true });

  const scheduleSentryInit = () => {
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(initSentry, { timeout: 3000 });
    } else {
      globalThis.setTimeout(initSentry, 1000);
    }
  };

  if (document.readyState === "complete") {
    globalThis.setTimeout(scheduleSentryInit, 4000);
  } else {
    window.addEventListener("load", () => globalThis.setTimeout(scheduleSentryInit, 4000), { once: true });
  }
}
