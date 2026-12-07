import { hasPotentialSupabaseSession } from "@/lib/supabaseSessionHint";
import { useEffect, useRef } from "react";

let recordedUserId: string | null = null;

const AUTH_ACTIVE_PREFIXES = ["/auth", "/dashboard", "/profile", "/settings"];

const shouldAttachSessionTracking = (pathname: string) =>
  hasPotentialSupabaseSession() || AUTH_ACTIVE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

export const useProductSessionTracking = (pathname = "/") => {
  const attachedRef = useRef(false);
  const cleanupRef = useRef<(() => void) | null>(null);
  const unmountedRef = useRef(false);

  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      cleanupRef.current?.();
      cleanupRef.current = null;
      attachedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (attachedRef.current || !shouldAttachSessionTracking(pathname)) {
      return;
    }

    attachedRef.current = true;

    void Promise.all([import("@/lib/supabase"), import("@/services/productAnalyticsService")])
      .then(([{ supabase }, { recordProductSession }]) => {
        if (unmountedRef.current) {
          attachedRef.current = false;
          return;
        }

        const recordForUser = async (userId?: string) => {
          if (!userId || recordedUserId === userId) return;

          try {
            await recordProductSession();
            recordedUserId = userId;
          } catch {
            console.warn("Failed to record product session");
          }
        };

        void supabase.auth.getSession().then(({ data }) => recordForUser(data.session?.user.id));

        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
          if (!session) {
            recordedUserId = null;
            return;
          }

          void recordForUser(session.user.id);
        });

        cleanupRef.current = () => {
          subscription.unsubscribe();
        };
      })
      .catch(() => {
        attachedRef.current = false;
      });
  }, [pathname]);
};
