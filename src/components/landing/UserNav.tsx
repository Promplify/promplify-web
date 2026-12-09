import { hasPotentialSupabaseSession } from "@/lib/supabaseSessionHint";
import type { Session } from "@supabase/supabase-js";
import { LogOut, Settings, User } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export function UserNav() {
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    if (!hasPotentialSupabaseSession()) {
      return;
    }

    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    void import("@/lib/supabase").then(({ supabase }) => {
      if (cancelled) return;

      void supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
        if (!cancelled) {
          setSession(currentSession);
        }
      });

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, nextSession) => {
        if (!cancelled) {
          setSession(nextSession);
        }
      });

      unsubscribe = () => subscription.unsubscribe();
    });

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  const handleSignOut = async () => {
    const { supabase } = await import("@/lib/supabase");
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  if (!session) return null;

  const fullName = typeof session.user.user_metadata?.full_name === "string" ? session.user.user_metadata.full_name : "";
  const initials = fullName
    ? fullName
        .split(" ")
        .filter(Boolean)
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
    : session.user.email?.charAt(0).toUpperCase() || "U";

  return (
    <div className="relative group">
      <button
        type="button"
        className="h-9 w-9 rounded-full bg-[#F5F3FF] border border-zinc-200 text-[#4C1D95] flex items-center justify-center hover:border-zinc-300 transition-colors overflow-hidden cursor-pointer"
        aria-label="Open account menu"
      >
        {session.user.user_metadata?.avatar_url ? (
          <>
            <img
              src={session.user.user_metadata.avatar_url}
              alt={fullName || "User"}
              className="h-9 w-9 object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
                e.currentTarget.nextElementSibling?.classList.remove("hidden");
              }}
            />
            <span className="hidden text-sm font-semibold">{initials}</span>
          </>
        ) : (
          <span className="text-sm font-semibold">{initials}</span>
        )}
      </button>
      <div className="absolute right-0 top-full mt-2 w-56 rounded-lg bg-white border border-zinc-200 shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all z-50">
        <div className="p-2">
          <div className="px-2.5 py-2 border-b border-zinc-200">
            <div className="text-sm font-medium text-zinc-950 truncate">{fullName || session.user.email}</div>
            <div className="text-xs text-zinc-500 truncate">{session.user.email}</div>
          </div>
          <div className="pt-1.5 space-y-0.5">
            <Link to="/profile" className="flex items-center px-2.5 py-1.5 text-sm rounded-md text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100">
              <User size={15} className="mr-2 text-zinc-500" />
              Profile
            </Link>
            <Link to="/settings" className="flex items-center px-2.5 py-1.5 text-sm rounded-md text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100">
              <Settings size={15} className="mr-2 text-zinc-500" />
              Settings
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center px-2.5 py-1.5 text-sm rounded-md text-red-600 hover:text-red-700 hover:bg-red-50 cursor-pointer text-left"
            >
              <LogOut size={15} className="mr-2" />
              Log out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
