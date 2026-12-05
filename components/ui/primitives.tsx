import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight, Loader2 } from "lucide-react";
import { avatarColor, cn, initials } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "sky" | "soft" | "dark";
type ButtonSize = "sm" | "md" | "lg" | "icon";

const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    "bg-ink text-white shadow-sm hover:bg-navy-800 active:bg-navy-950 disabled:bg-slate-300",
  secondary:
    "border border-slate-200 bg-white text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-slate-300 hover:bg-slate-50 active:bg-slate-100 disabled:text-slate-400",
  ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:text-slate-300",
  danger: "bg-rose-600 text-white shadow-sm hover:bg-rose-700 active:bg-rose-800 disabled:bg-rose-300",
  sky: "bg-sky-500 text-white shadow-sm shadow-sky-500/20 hover:bg-sky-600 active:bg-sky-700 disabled:bg-sky-300",
  soft: "bg-sky-50 text-sky-700 hover:bg-sky-100 active:bg-sky-200/70 disabled:text-sky-300",
  dark: "bg-white/10 text-white backdrop-blur hover:bg-white/[0.16] active:bg-white/20",
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: "h-8 gap-1.5 rounded-lg px-3 text-xs font-semibold",
  md: "h-10 gap-2 rounded-xl px-4 text-sm font-semibold",
  lg: "h-11 gap-2 rounded-xl px-5 text-sm font-semibold",
  icon: "h-9 w-9 rounded-lg",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cn(
    "inline-flex select-none items-center justify-center whitespace-nowrap transition-all duration-150 disabled:cursor-not-allowed",
    buttonVariants[variant],
    buttonSizes[size],
    className,
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  leftIcon,
  rightIcon,
  className,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={buttonStyles({ variant, size, className })}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 size={15} className="animate-spin" /> : leftIcon}
      {children}
      {!loading && rightIcon}
    </button>
  );
}

export function Card({
  children,
  className,
  interactive = false,
}: {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200/70 bg-white shadow-card",
        interactive && "transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300/80 hover:shadow-lift",
        className,
      )}
    >
      {children}
    </div>
  );
}

type BadgeTone = "neutral" | "success" | "warning" | "danger" | "info" | "navy" | "sky" | "violet" | "dark";

const badgeTones: Record<BadgeTone, string> = {
  neutral: "bg-slate-100 text-slate-600 ring-slate-200/60",
  success: "bg-emerald-50 text-emerald-700 ring-emerald-200/60",
  warning: "bg-amber-50 text-amber-700 ring-amber-200/60",
  danger: "bg-rose-50 text-rose-700 ring-rose-200/60",
  info: "bg-sky-50 text-sky-700 ring-sky-200/60",
  navy: "bg-navy-50 text-navy-700 ring-navy-200/60",
  sky: "bg-sky-100/80 text-sky-700 ring-sky-200/60",
  violet: "bg-violet-50 text-violet-700 ring-violet-200/60",
  dark: "bg-white/10 text-sky-200 ring-white/10",
};

export function Badge({
  children,
  tone = "neutral",
  dot = false,
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ring-1 ring-inset",
        badgeTones[tone],
        className,
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />}
      {children}
    </span>
  );
}

export function Avatar({
  name,
  size = "md",
  className,
  ring = false,
  status,
}: {
  name: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
  className?: string;
  ring?: boolean;
  status?: "online" | "offline" | "away";
}) {
  const sizes = {
    xs: "h-7 w-7 text-[10px]",
    sm: "h-8 w-8 text-[11px]",
    md: "h-10 w-10 text-xs",
    lg: "h-12 w-12 text-sm",
    xl: "h-16 w-16 text-lg",
    "2xl": "h-24 w-24 text-2xl",
  };
  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      <span
        className={cn(
          "flex items-center justify-center rounded-xl font-display font-bold tracking-wide",
          avatarColor(name),
          sizes[size],
          ring && "ring-4 ring-white",
        )}
      >
        {initials(name)}
      </span>
      {status && (
        <span
          className={cn(
            "absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white",
            status === "online" ? "bg-emerald-500" : status === "away" ? "bg-amber-400" : "bg-slate-300",
          )}
        />
      )}
    </span>
  );
}

export function Progress({
  value,
  className,
  barClassName,
  size = "md",
}: {
  value: number;
  className?: string;
  barClassName?: string;
  size?: "sm" | "md";
}) {
  return (
    <div className={cn("w-full overflow-hidden rounded-full bg-slate-100", size === "sm" ? "h-1.5" : "h-2", className)}>
      <div
        className={cn("h-full rounded-full transition-[width] duration-500", barClassName ?? "bg-sky-500")}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}

export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
}: {
  title: ReactNode;
  description?: ReactNode;
  eyebrow?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 animate-fade-in">
        {eyebrow && (
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-sky-600">{eyebrow}</p>
        )}
        <h1 className="font-display text-[1.65rem] font-extrabold tracking-[-0.035em] text-ink sm:text-[1.9rem]">
          {title}
        </h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

const metricTones = {
  sky: { icon: "bg-sky-50 text-sky-600", line: "#38bdf8", surface: "#e0f2fe" },
  emerald: { icon: "bg-emerald-50 text-emerald-600", line: "#10b981", surface: "#d1fae5" },
  violet: { icon: "bg-violet-50 text-violet-600", line: "#8b5cf6", surface: "#ede9fe" },
  amber: { icon: "bg-amber-50 text-amber-600", line: "#f59e0b", surface: "#fef3c7" },
  rose: { icon: "bg-rose-50 text-rose-600", line: "#f43f5e", surface: "#ffe4e6" },
  navy: { icon: "bg-navy-50 text-navy-700", line: "#1e3a8a", surface: "#e4ebf5" },
};

export type MetricTone = keyof typeof metricTones;

export function MetricCard({
  label,
  value,
  icon: Icon,
  trend,
  trendLabel,
  subtitle,
  tone = "sky",
  sparkline,
  onClick,
  className,
}: {
  label: string;
  value: ReactNode;
  icon: LucideIcon;
  trend?: number;
  trendLabel?: string;
  subtitle?: string;
  tone?: MetricTone;
  sparkline?: number[];
  onClick?: () => void;
  className?: string;
}) {
  const theme = metricTones[tone];
  const points = sparkline?.length
    ? sparkline
        .map((point, index) => {
          const x = (index / Math.max(1, sparkline.length - 1)) * 100;
          const min = Math.min(...sparkline);
          const max = Math.max(...sparkline);
          const y = 34 - ((point - min) / Math.max(1, max - min)) * 26;
          return `${x},${y}`;
        })
        .join(" ")
    : null;

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-5 shadow-card",
        onClick && "cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lift",
        className,
      )}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") onClick();
            }
          : undefined
      }
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[12px] font-semibold text-slate-500">{label}</p>
        <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl transition-transform group-hover:scale-105", theme.icon)}>
          <Icon size={17} strokeWidth={2} />
        </span>
      </div>
      <div className="mt-2 flex items-end gap-3">
        <p className="font-display text-[1.72rem] font-extrabold leading-none tracking-[-0.045em] text-ink">
          {value}
        </p>
        {trend !== undefined && (
          <span
            className={cn(
              "mb-0.5 inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold",
              trend >= 0 ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600",
            )}
          >
            {trend >= 0 ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="mt-2 flex items-end justify-between gap-2">
        <p className="text-[11px] text-slate-400">
          {trendLabel ?? subtitle}
        </p>
        {points && (
          <svg viewBox="0 0 100 36" className="h-8 w-20 shrink-0 overflow-visible opacity-80" preserveAspectRatio="none" aria-hidden="true">
            <polyline points={points} fill="none" stroke={theme.line} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center px-6 py-14 text-center", className)}>
      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <Icon size={22} />
      </span>
      <h3 className="font-display text-base font-bold text-slate-800">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-slate-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function SectionHeading({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <h2 className="font-display text-[15px] font-bold text-ink">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-slate-400">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-lg bg-slate-100", className)} />;
}
