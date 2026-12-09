import { Logo } from "@/components/landing/Logo";
import { ExternalLink } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { DashboardUserNav } from "./DashboardUserNav";

export function DashboardHeader() {
  const location = useLocation();

  const normalizePath = (path: string) => (path === "/" ? "/" : path.replace(/\/+$/, ""));
  const isActive = (path: string) => normalizePath(location.pathname) === normalizePath(path);

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-7 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="inline-flex items-center shrink-0 hover:opacity-90 transition-opacity">
          <Logo />
        </Link>

        <div className="flex items-center gap-3 sm:gap-6">
          <nav className="flex items-center gap-3 sm:gap-6" aria-label="Workbench navigation">
            <Link
              to="/"
              className={`text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                isActive("/") ? "text-zinc-950" : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              Home
            </Link>
            <Link
              to="/templates/"
              className={`hidden md:inline-block text-sm font-medium transition-colors whitespace-nowrap ${
                isActive("/templates/") ? "text-zinc-950" : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              Templates
            </Link>
            <Link
              to="/discover/"
              className={`hidden sm:inline-block text-sm font-medium transition-colors whitespace-nowrap ${
                isActive("/discover/") ? "text-zinc-950" : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              Discover
            </Link>
            <Link
              to="/api-docs/"
              className={`hidden lg:inline-block text-sm font-medium transition-colors whitespace-nowrap ${
                isActive("/api-docs/") ? "text-zinc-950" : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              API Docs
            </Link>
            <a
              href="https://github.com/Promplify/promplify-web"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden xl:inline-flex items-center gap-1 text-sm font-medium text-zinc-600 hover:text-zinc-950 transition-colors whitespace-nowrap"
              title="View Promplify on GitHub"
            >
              <span>GitHub</span>
              <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
            </a>
            <Link
              to="/dashboard"
              className={`text-xs sm:text-sm font-medium transition-colors whitespace-nowrap px-2.5 py-1.5 rounded-md ${
                isActive("/dashboard") ? "bg-[#F5F3FF] text-[#4C1D95] border border-[#DDD6FE]" : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              Workspace
            </Link>
          </nav>
          <DashboardUserNav />
        </div>
      </div>
    </header>
  );
}
