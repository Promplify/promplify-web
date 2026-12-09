import { hasPotentialSupabaseSession } from "@/lib/supabaseSessionHint";
import { captureUtmFromLocation, getStoredUtmMetadata } from "@/lib/utmAttribution";
import { useEffect, useRef } from "react";

let recordedUserId: string | null = null;
let recordedUtmCampaign: string | undefined;

const AUTH_ACTIVE_PREFIXES = ["/auth", "/dashboard", "/profile", "/settings"];

const shouldAttachSessionTracking = (pathname: string) =>
  hasPotentialSupabaseSession() || AUTH_ACTIVE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

export const useProductSessionTracking = (pathname = "/", search = "") => {
  const attachedRef = useRef(false);
  const cleanupRef = useRef<(() => void) | null>(null);
  const unmountedRef = useRef(false);
  const currentUserIdRef = useRef<string | undefined>(undefined);
  const recordForUserRef = useRef<((userId?: string) => Promise<void>) | null>(null);

  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      cleanupRef.current?.();
      cleanupRef.current = null;
      attachedRef.current = false;
      currentUserIdRef.current = undefined;
      recordForUserRef.current = null;
    };
  }, []);

  useEffect(() => {
    const activeSearch = search || (typeof window !== "undefined" ? window.location.search : "");
    captureUtmFromLocation(activeSearch);

    const storedUtm = getStoredUtmMetadata();
    if (attachedRef.current && currentUserIdRef.current && storedUtm.utm_campaign && storedUtm.utm_campaign !== recordedUtmCampaign) {
      void recordForUserRef.current?.(currentUserIdRef.current);
    }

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
          currentUserIdRef.current = userId;
          if (!userId) return;

          captureUtmFromLocation();
          const utmMetadata = getStoredUtmMetadata();
          const currentCampaign = utmMetadata.utm_campaign;

          if (recordedUserId === userId && (!currentCampaign || recordedUtmCampaign === currentCampaign)) {
            return;
          }

          try {
            await recordProductSession(utmMetadata);
            recordedUserId = userId;
            recordedUtmCampaign = currentCampaign;
          } catch {
            console.warn("Failed to record product session");
          }
        };

        recordForUserRef.current = recordForUser;

        void supabase.auth.getSession().then(({ data }) => recordForUser(data.session?.user.id));

        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
          if (!session) {
            recordedUserId = null;
            recordedUtmCampaign = undefined;
            currentUserIdRef.current = undefined;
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
  }, [pathname, search]);
};
