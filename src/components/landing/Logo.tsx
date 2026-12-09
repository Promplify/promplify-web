interface LogoProps {
  className?: string;
  wordmarkClassName?: string;
}

export const Logo = ({ className = "", wordmarkClassName = "text-zinc-950" }: LogoProps) => {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`.trim()}>
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true" className="h-7 w-7 shrink-0">
        <rect width="28" height="28" rx="7" fill="#2C106A" />
        <rect x="6" y="7" width="16" height="4.2" rx="1.5" fill="#FFFFFF" />
        <rect x="6" y="13.2" width="11.5" height="3.2" rx="1.2" fill="#C4B5FD" />
        <rect x="6" y="18.2" width="7.5" height="3.2" rx="1.2" fill="#A78BFA" />
        <circle cx="20.2" cy="19.6" r="2.1" fill="#FFFFFF" />
      </svg>
      <span className={`text-base font-semibold tracking-[-0.02em] ${wordmarkClassName}`.trim()}>Promplify</span>
    </div>
  );
};
