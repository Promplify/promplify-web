import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { getErrorMessage } from "@/lib/errors";
import { hasPotentialSupabaseSession } from "@/lib/supabaseSessionHint";
import type { Session } from "@supabase/supabase-js";
import { Download, ExternalLink, LogOut, Menu, Settings, Upload, User, X } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { EcosystemBar } from "./EcosystemBar";
import { Logo } from "./Logo";

const NAV_LINKS = [
  { label: "Templates", to: "/templates/" },
  { label: "Discover", to: "/discover/" },
  { label: "API Docs", to: "/api-docs/" },
  { label: "Changelog", to: "/changelog/" },
] as const;

export const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const location = useLocation();
  const authAttachedRef = useRef(false);
  const authCleanupRef = useRef<(() => void) | null>(null);
  const unmountedRef = useRef(false);

  const normalizePath = (path: string) => (path === "/" ? "/" : path.replace(/\/+$/, ""));
  const isActive = (path: string) => normalizePath(location.pathname) === normalizePath(path);

  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      authCleanupRef.current?.();
      authCleanupRef.current = null;
      authAttachedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (authAttachedRef.current || !hasPotentialSupabaseSession()) {
      return;
    }

    authAttachedRef.current = true;

    void import("@/lib/supabase")
      .then(({ supabase }) => {
        if (unmountedRef.current) {
          authAttachedRef.current = false;
          return;
        }

        void supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
          if (!unmountedRef.current) {
            setSession(currentSession);
          }
        });

        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, nextSession) => {
          if (!unmountedRef.current) {
            setSession(nextSession);
          }
        });

        authCleanupRef.current = () => {
          subscription.unsubscribe();
        };
      })
      .catch(() => {
        authAttachedRef.current = false;
      });
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      const { supabase } = await import("@/lib/supabase");
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setSession(null);
      toast.success("Logged out successfully");
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Failed to logout");
    }
  };

  const handleExport = async () => {
    if (!session) return;
    try {
      const { exportUserData } = await import("@/services/promptService");
      const data = await exportUserData(session.user.id);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `promplify-export-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("Data exported successfully");
    } catch (error) {
      console.error("Error exporting data:", error);
      toast.error("Failed to export data");
    }
  };

  const handleImportClick = () => {
    if (!session) {
      toast.error("Please sign in first");
      return;
    }
    fileInputRef.current?.click();
  };

  const handleImportChange = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!session) return;
    const loadingId = toast.loading("Importing data...");
    try {
      const file = e.target.files?.[0];
      if (!file) return;
      const text = await file.text();
      const payload = JSON.parse(text);
      const { importUserData } = await import("@/services/promptService");
      const result = await importUserData(session.user.id, payload);
      toast.success(`Imported ${result.prompts_created} prompts, ${result.categories_created} categories, ${result.tags_created} tags`, { id: loadingId });
      setTimeout(() => window.location.reload(), 500);
    } catch (error: unknown) {
      console.error("Error importing data:", error);
      toast.error(`Failed to import: ${getErrorMessage(error, "Unknown error")}`, { id: loadingId });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const displayName = session?.user.user_metadata?.full_name || session?.user.user_metadata?.name || session?.user.email || "";
  const avatarInitial = displayName.charAt(0).toUpperCase() || "U";

  return (
    <>
      <EcosystemBar />
      <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-7">
          <div className="flex items-center justify-between h-16 gap-6">
            <Link to="/" className="inline-flex items-center shrink-0 hover:opacity-90 transition-opacity">
              <Logo />
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive(item.to) ? "text-zinc-950" : "text-zinc-600 hover:text-zinc-950"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <a
                href="https://github.com/Promplify/promplify-web"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-950 transition-colors whitespace-nowrap"
                title="View Promplify on GitHub"
              >
                <span>GitHub</span>
                <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
              </a>
            </nav>

            {/* Desktop Right Actions */}
            <div className="hidden md:flex items-center gap-3 shrink-0">
              {session ? (
                <>
                  <Link to="/dashboard">
                    <Button size="sm" className="h-9 px-3.5 rounded-lg bg-[#2C106A] hover:bg-[#1E0B4B] text-white font-medium shadow-none">
                      Workspace
                    </Button>
                  </Link>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        className="rounded-full focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#2C106A] focus-visible:ring-offset-2 cursor-pointer"
                        aria-label="Open account menu"
                      >
                        <Avatar className="w-9 h-9 border border-zinc-200 hover:border-zinc-300 transition-colors">
                          <AvatarImage
                            src={session.user.user_metadata?.avatar_url || session.user.user_metadata?.picture}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                              e.currentTarget.nextElementSibling?.classList.remove("hidden");
                            }}
                          />
                          <AvatarFallback className="bg-[#F5F3FF] text-[#4C1D95] text-sm font-semibold">{avatarInitial}</AvatarFallback>
                        </Avatar>
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56 mt-2 bg-white border-zinc-200 text-zinc-900 shadow-lg" align="end">
                      <div className="flex flex-col space-y-1 p-2">
                        <p className="text-sm font-medium leading-none text-zinc-950 truncate">{displayName}</p>
                        <p className="text-xs leading-none text-zinc-500 truncate">{session.user.email}</p>
                      </div>
                      <DropdownMenuSeparator className="bg-zinc-200" />
                      <DropdownMenuItem asChild className="cursor-pointer text-zinc-700 focus:text-zinc-950 focus:bg-zinc-100">
                        <Link to="/profile" className="flex items-center w-full">
                          <User className="mr-2 h-4 w-4 text-zinc-500" />
                          <span>Profile</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="cursor-pointer text-zinc-700 focus:text-zinc-950 focus:bg-zinc-100">
                        <Link to="/settings" className="flex items-center w-full">
                          <Settings className="mr-2 h-4 w-4 text-zinc-500" />
                          <span>Settings</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={handleExport} className="cursor-pointer text-zinc-700 focus:text-zinc-950 focus:bg-zinc-100">
                        <Download className="mr-2 h-4 w-4 text-zinc-500" />
                        <span>Export Data</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={handleImportClick} className="cursor-pointer text-zinc-700 focus:text-zinc-950 focus:bg-zinc-100">
                        <Upload className="mr-2 h-4 w-4 text-zinc-500" />
                        <span>Import Data</span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-zinc-200" />
                      <DropdownMenuItem onSelect={handleLogout} className="text-red-600 focus:text-red-700 focus:bg-red-50 cursor-pointer">
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Log out</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <>
                  <Link to="/auth">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-9 px-3.5 rounded-lg text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 font-medium shadow-none"
                    >
                      Sign in
                    </Button>
                  </Link>
                  <Link to="/auth?mode=signup">
                    <Button size="sm" className="h-9 px-3.5 rounded-lg bg-[#2C106A] hover:bg-[#1E0B4B] text-white font-medium shadow-none">
                      Open Workspace
                    </Button>
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button - Sheet */}
            <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  className="md:hidden text-zinc-700 hover:text-zinc-950 p-2 rounded-lg hover:bg-zinc-100 transition-colors"
                  aria-label="Toggle Menu"
                >
                  <Menu className="w-5 h-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[280px] sm:w-[320px] bg-white border-zinc-200 text-zinc-950 p-0 [&>button]:hidden">
                {/* Mobile menu header */}
                <div className="flex items-center justify-between px-5 h-16 border-b border-zinc-200">
                  <Link to="/" onClick={() => setIsMenuOpen(false)} className="inline-flex items-center hover:opacity-90 transition-opacity">
                    <Logo />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setIsMenuOpen(false)}
                    className="text-zinc-500 hover:text-zinc-950 transition-colors p-2 hover:bg-zinc-100 rounded-lg"
                    aria-label="Close menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Mobile menu content */}
                <div className="flex flex-col p-5 space-y-5 overflow-y-auto h-[calc(100vh-4rem)]">
                  <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
                    {NAV_LINKS.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className={`text-sm font-medium px-3 py-2.5 rounded-lg transition-colors ${
                          isActive(item.to) ? "text-zinc-950 bg-zinc-100" : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50"
                        }`}
                        onClick={() => setIsMenuOpen(false)}
                      >
                        {item.label}
                      </Link>
                    ))}
                    <a
                      href="https://github.com/Promplify/promplify-web"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50 transition-colors text-sm font-medium px-3 py-2.5 rounded-lg inline-flex items-center justify-between"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span>GitHub</span>
                      <ExternalLink className="w-4 h-4 text-zinc-400" />
                    </a>
                    {session && (
                      <Link
                        to="/dashboard"
                        className={`text-sm font-medium px-3 py-2.5 rounded-lg transition-colors ${
                          isActive("/dashboard") ? "text-zinc-950 bg-zinc-100" : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50"
                        }`}
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Workspace
                      </Link>
                    )}
                  </nav>

                  {/* User actions */}
                  {session ? (
                    <div className="flex flex-col space-y-1 pt-4 border-t border-zinc-200">
                      <Link
                        to="/profile"
                        className="flex items-center gap-3 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50 transition-colors text-sm font-medium px-3 py-2.5 rounded-lg"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <User className="w-4 h-4 text-zinc-500" />
                        <span>Profile</span>
                      </Link>
                      <Link
                        to="/settings"
                        className="flex items-center gap-3 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50 transition-colors text-sm font-medium px-3 py-2.5 rounded-lg"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <Settings className="w-4 h-4 text-zinc-500" />
                        <span>Settings</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          void handleExport();
                          setIsMenuOpen(false);
                        }}
                        className="flex items-center gap-3 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50 transition-colors text-sm font-medium px-3 py-2.5 rounded-lg text-left"
                      >
                        <Download className="w-4 h-4 text-zinc-500" />
                        <span>Export Data</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleImportClick();
                          setIsMenuOpen(false);
                        }}
                        className="flex items-center gap-3 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50 transition-colors text-sm font-medium px-3 py-2.5 rounded-lg text-left"
                      >
                        <Upload className="w-4 h-4 text-zinc-500" />
                        <span>Import Data</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          void handleLogout();
                          setIsMenuOpen(false);
                        }}
                        className="flex items-center gap-3 text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors text-sm font-medium px-3 py-2.5 rounded-lg text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Log out</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2.5 pt-4 border-t border-zinc-200">
                      <Link to="/auth" onClick={() => setIsMenuOpen(false)}>
                        <Button variant="outline" className="w-full h-10 border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50 shadow-none">
                          Sign in
                        </Button>
                      </Link>
                      <Link to="/auth?mode=signup" onClick={() => setIsMenuOpen(false)}>
                        <Button className="w-full h-10 bg-[#2C106A] hover:bg-[#1E0B4B] text-white shadow-none">Open Workspace</Button>
                      </Link>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
      <input ref={fileInputRef} onChange={handleImportChange} type="file" accept="application/json,.json" className="hidden" />
    </>
  );
};
