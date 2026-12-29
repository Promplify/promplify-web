import { ECOSYSTEM_LINKS } from "@/lib/ecosystemLinks";

export function EcosystemBar() {
  return (
    <aside aria-label="Ecosystem tools" className="w-full bg-[#FAFAFB] border-b border-zinc-200 text-xs sm:text-[13px] text-zinc-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-7 min-h-9 py-1.5 flex items-center justify-center gap-x-2 whitespace-nowrap overflow-hidden">
        <span className="hidden sm:inline text-zinc-500">More tools:</span>
        {ECOSYSTEM_LINKS.map((link, index) => (
          <span key={link.id} className="inline-flex items-center gap-x-2">
            {index > 0 && (
              <span aria-hidden="true" className="text-zinc-400">
                &middot;
              </span>
            )}
            <a
              href={link.href}
              target="_blank"
              rel={link.rel}
              className="font-medium text-zinc-900 hover:text-[#2C106A] underline decoration-zinc-300 underline-offset-2 hover:decoration-[#2C106A] transition-colors"
            >
              {link.label}
              <span className="hidden sm:inline font-normal text-zinc-600">{link.desktopSuffix}</span>
              {link.mobileSuffix && <span className="sm:hidden font-normal text-zinc-600">{link.mobileSuffix}</span>}
            </a>
          </span>
        ))}
      </div>
    </aside>
  );
}
