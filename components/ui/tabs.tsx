"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TabItem {
  id: string;
  label: string;
  icon?: ReactNode;
  count?: number;
}

export function Tabs({
  items,
  active,
  onChange,
  variant = "underline",
  className,
}: {
  items: TabItem[];
  active: string;
  onChange: (id: string) => void;
  variant?: "underline" | "pills";
  className?: string;
}) {
  if (variant === "pills") {
    return (
      <div className={cn("inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-slate-200/80 bg-slate-50 p-1", className)}>
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition",
              active === item.id
                ? "bg-white text-ink shadow-sm ring-1 ring-slate-200/50"
                : "text-slate-500 hover:text-slate-800",
            )}
          >
            {item.icon}
            {item.label}
            {item.count !== undefined && (
              <span
                className={cn(
                  "ml-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold",
                  active === item.id ? "bg-sky-50 text-sky-700" : "bg-slate-200/70 text-slate-500",
                )}
              >
                {item.count}
              </span>
            )}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("flex gap-1 overflow-x-auto border-b border-slate-200/80", className)}>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onChange(item.id)}
          className={cn(
            "relative flex shrink-0 items-center gap-1.5 px-1 pb-3 pt-1 text-sm font-semibold transition-colors first:pr-4",
            active === item.id ? "text-ink" : "text-slate-400 hover:text-slate-700",
            active === item.id &&
              "after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:rounded-full after:bg-sky-500",
          )}
        >
          {item.icon}
          {item.label}
          {item.count !== undefined && (
            <span
              className={cn(
                "ml-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                active === item.id ? "bg-sky-100 text-sky-700" : "bg-slate-100 text-slate-500",
              )}
            >
              {item.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
