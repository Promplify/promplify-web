import { Link } from "react-router-dom";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-[#FAFAFB] border-t border-zinc-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-7 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr] gap-8 pb-8 border-b border-zinc-200">
          <div>
            <Link to="/" className="inline-flex items-center mb-3 hover:opacity-90 transition-opacity">
              <Logo />
            </Link>
            <p className="text-sm text-zinc-600 max-w-[280px] leading-relaxed">
              Open-source prompt management for creating, versioning, sharing, and integrating reusable AI workflows.
            </p>
          </div>

          <div>
            <h4 className="text-[13px] font-semibold text-zinc-950 mb-3">Product</h4>
            <ul className="space-y-2 text-[13.5px]">
              <li>
                <Link to="/templates/" className="text-zinc-600 hover:text-zinc-950 transition-colors">
                  Templates
                </Link>
              </li>
              <li>
                <Link to="/discover/" className="text-zinc-600 hover:text-zinc-950 transition-colors">
                  Discover
                </Link>
              </li>
              <li>
                <Link to="/api-docs/" className="text-zinc-600 hover:text-zinc-950 transition-colors">
                  API Docs
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="text-zinc-600 hover:text-zinc-950 transition-colors">
                  Workspace
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[13px] font-semibold text-zinc-950 mb-3">Project</h4>
            <ul className="space-y-2 text-[13.5px]">
              <li>
                <Link to="/about/" className="text-zinc-600 hover:text-zinc-950 transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link to="/changelog/" className="text-zinc-600 hover:text-zinc-950 transition-colors">
                  Changelog
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/Promplify/promplify-web"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-zinc-600 hover:text-zinc-950 transition-colors"
                >
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/Promplify/promplify-web/blob/main/.github/CONTRIBUTING.md"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-zinc-600 hover:text-zinc-950 transition-colors"
                >
                  Contributing
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[13px] font-semibold text-zinc-950 mb-3">Legal &amp; Contact</h4>
            <ul className="space-y-2 text-[13.5px]">
              <li>
                <Link to="/privacy/" className="text-zinc-600 hover:text-zinc-950 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms/" className="text-zinc-600 hover:text-zinc-950 transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/Promplify/promplify-web/blob/main/.github/SECURITY.md"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-zinc-600 hover:text-zinc-950 transition-colors"
                >
                  Security
                </a>
              </li>
              <li>
                <a href="mailto:support@promplify.com" className="text-zinc-600 hover:text-zinc-950 transition-colors">
                  support@promplify.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-[13px] text-zinc-500">
          <span>&copy; 2026 GuGuData, LLC. Promplify is open source under the MIT License.</span>
          <span>1111B S Governors Ave STE 3590, Dover, DE 19904, United States</span>
        </div>
      </div>
    </footer>
  );
}
