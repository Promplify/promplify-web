import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { getErrorMessage } from "@/lib/errors";
import { supabase } from "@/lib/supabase";
import { exportUserData, importUserData } from "@/services/promptService";
import type { Session } from "@supabase/supabase-js";
import { Download, LogOut, Settings, Upload, User } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

export function DashboardUserNav() {
  const [session, setSession] = useState<Session | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    void supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      if (active) {
        setSession(currentSession);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) {
        setSession(nextSession);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      toast.success("Logged out successfully");
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Failed to logout");
    }
  };

  const handleExport = async () => {
    try {
      if (!session?.user?.id) {
        toast.error("Please login to export data");
        return;
      }
      const data = await exportUserData(session.user.id);
      const jsonString = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonString], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `promplify-data-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("Data exported successfully");
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Failed to export data");
    }
  };

  const handleImportClick = () => {
    if (!session) {
      toast.error("Please login to import data");
      return;
    }
    fileInputRef.current?.click();
  };

  const handleImportChange = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!session?.user?.id) return;
    const loadingId = toast.loading("Importing data...");
    try {
      const file = e.target.files?.[0];
      if (!file) return;
      const text = await file.text();
      const payload = JSON.parse(text);
      const result = await importUserData(session.user.id, payload);
      toast.success(`Imported ${result.prompts_created} prompts, ${result.categories_created} categories, ${result.tags_created} tags`, { id: loadingId });
      setTimeout(() => window.location.reload(), 500);
    } catch (error: unknown) {
      console.error("Import error:", error);
      toast.error(`Failed to import data: ${getErrorMessage(error, "Unknown error")}`, { id: loadingId });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  if (!session) return null;

  const displayName =
    (typeof session.user.user_metadata?.full_name === "string" && session.user.user_metadata.full_name) ||
    (typeof session.user.user_metadata?.name === "string" && session.user.user_metadata.name) ||
    session.user.email ||
    "User";
  const avatarInitial = displayName.charAt(0).toUpperCase() || "U";
  const avatarUrl =
    (typeof session.user.user_metadata?.avatar_url === "string" && session.user.user_metadata.avatar_url) ||
    (typeof session.user.user_metadata?.picture === "string" && session.user.user_metadata.picture) ||
    "";

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="rounded-full focus:outline-hidden focus-visible:ring-2 focus-visible:ring-[#2C106A] focus-visible:ring-offset-2 cursor-pointer"
            aria-label="Open account menu"
          >
            <Avatar className="h-9 w-9 border border-zinc-200 hover:border-zinc-300 transition-colors">
              <AvatarImage
                src={avatarUrl}
                alt={displayName}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                  e.currentTarget.nextElementSibling?.classList.remove("hidden");
                }}
              />
              <AvatarFallback className="bg-[#F5F3FF] text-[#4C1D95] text-sm font-semibold">{avatarInitial}</AvatarFallback>
            </Avatar>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56 mt-2 bg-white border-zinc-200 text-zinc-900 shadow-lg" align="end" forceMount>
          <div className="flex flex-col space-y-1 p-2">
            <p className="text-sm font-medium leading-none text-zinc-950 truncate">{displayName}</p>
            <p className="text-xs leading-none text-zinc-500 truncate">{session.user.email}</p>
          </div>
          <DropdownMenuSeparator className="bg-zinc-200" />
          <DropdownMenuItem asChild className="cursor-pointer text-zinc-700 focus:text-zinc-950 focus:bg-zinc-100">
            <Link to="/settings?tab=profile" className="flex items-center w-full">
              <User className="mr-2 h-4 w-4 text-zinc-500" />
              <span>Profile</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="cursor-pointer text-zinc-700 focus:text-zinc-950 focus:bg-zinc-100">
            <Link to="/settings?tab=tokens" className="flex items-center w-full">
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
      <input ref={fileInputRef} onChange={handleImportChange} type="file" accept="application/json,.json" className="hidden" />
    </>
  );
}
