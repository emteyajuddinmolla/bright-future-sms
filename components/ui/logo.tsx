import { cn } from "@/lib/utils";

export function BrandMark({ className, src }: { className?: string; src?: string }) {
  if (src) {
    return (
      <span className={cn("inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[14px] bg-white ring-1 ring-slate-200/60", className)}>
        <img src={src} alt="School logo" className="h-full w-full object-contain" />
      </span>
    );
  }
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-10 w-10", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="brand-mark-bg" x1="5" y1="4" x2="43" y2="45" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0B1B3A" />
          <stop offset="1" stopColor="#163B65" />
        </linearGradient>
        <linearGradient id="brand-mark-page" x1="14" y1="20" x2="37" y2="35" gradientUnits="userSpaceOnUse">
          <stop stopColor="#BAE6FD" />
          <stop offset="1" stopColor="#38BDF8" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill="url(#brand-mark-bg)" />
      <circle cx="35.5" cy="12.5" r="3.2" fill="#FBBF24" />
      <path
        d="M12 31.7c4.9-2.4 8.3-2.1 12 .5 3.7-2.6 7.1-2.9 12-.5V18.1c-4.9-2.4-8.3-2.1-12 .5-3.7-2.6-7.1-2.9-12-.5v13.6Z"
        fill="white"
        fillOpacity=".96"
      />
      <path
        d="M15.2 20.6c2.8-.9 5-.5 7.2.9v8.6c-2.4-1.5-4.6-1.8-7.2-1V20.6Z"
        fill="url(#brand-mark-page)"
      />
      <path d="M24 16.9v13" stroke="#94A3B8" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M12 34.8h24" stroke="#7DD3FC" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function LogoLockup({
  variant = "light",
  compact = false,
  className,
  src,
}: {
  variant?: "light" | "dark";
  compact?: boolean;
  className?: string;
  src?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <BrandMark src={src} className={cn("shrink-0 shadow-lg shadow-black/10", compact ? "h-9 w-9" : "h-10 w-10")} />
      {!compact && (
        <div className="min-w-0">
          <p
            className={cn(
              "truncate font-display text-[15px] font-extrabold leading-tight tracking-[-0.03em]",
              variant === "light" ? "text-white" : "text-ink",
            )}
          >
            Bright Future
          </p>
          <p
            className={cn(
              "truncate text-[10px] font-semibold uppercase tracking-[0.16em]",
              variant === "light" ? "text-sky-200/70" : "text-slate-400",
            )}
          >
            International School
          </p>
        </div>
      )}
    </div>
  );
}
