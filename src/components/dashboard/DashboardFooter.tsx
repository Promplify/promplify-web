import { Github, Mail } from "lucide-react";
import { Link } from "react-router-dom";

export function DashboardFooter() {
  return (
    <footer className="w-full bg-[#FAFAFB] border-t border-zinc-200">
      <div className="w-full px-4 sm:px-5 h-8 flex items-center justify-between gap-2 text-[11.5px] text-zinc-500">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="font-medium text-zinc-700 truncate">Promplify Workspace</span>
          <span className="hidden sm:inline text-zinc-300">&middot;</span>
          <span className="hidden sm:inline truncate">&copy; {new Date().getFullYear()} GuGuData, LLC &middot; MIT License</span>
        </div>
        <div className="flex items-center gap-3.5 shrink-0">
          <Link to="/privacy/" className="text-zinc-500 hover:text-zinc-950 transition-colors">
            Privacy
          </Link>
          <Link to="/terms/" className="text-zinc-500 hover:text-zinc-950 transition-colors">
            Terms
          </Link>
          <a
            href="https://github.com/Promplify/promplify-web/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-500 hover:text-zinc-950 transition-colors inline-flex items-center"
            aria-label="Promplify GitHub Issues"
          >
            <Github className="w-3.5 h-3.5" />
          </a>
          <a
            href="mailto:support@promplify.com"
            className="text-zinc-500 hover:text-zinc-950 transition-colors inline-flex items-center"
            aria-label="Email support"
          >
            <Mail className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
