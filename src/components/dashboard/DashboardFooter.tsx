import { Github, Mail } from "lucide-react";
import { Link } from "react-router-dom";

export function DashboardFooter() {
  return (
    <footer className="w-full bg-[#FAFAFB] border-t border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-7 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
        <div className="flex items-center gap-3">
          <span className="font-medium text-zinc-700">Promplify Workspace</span>
          <span className="hidden sm:inline text-zinc-300">&middot;</span>
          <span className="hidden sm:inline">&copy; {new Date().getFullYear()} GuGuData, LLC &middot; MIT License</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/privacy/" className="text-zinc-600 hover:text-zinc-950 transition-colors">
            Privacy
          </Link>
          <Link to="/terms/" className="text-zinc-600 hover:text-zinc-950 transition-colors">
            Terms
          </Link>
          <a
            href="https://github.com/Promplify/promplify-web/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-600 hover:text-zinc-950 transition-colors inline-flex items-center gap-1"
            aria-label="Promplify GitHub Issues"
          >
            <Github className="w-3.5 h-3.5" />
          </a>
          <a
            href="mailto:support@promplify.com"
            className="text-zinc-600 hover:text-zinc-950 transition-colors inline-flex items-center gap-1"
            aria-label="Email support"
          >
            <Mail className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
