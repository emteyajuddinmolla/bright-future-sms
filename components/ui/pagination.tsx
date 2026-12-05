"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Pagination({
  page,
  totalPages,
  onChange,
  total,
  pageSize,
  className,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  total?: number;
  pageSize?: number;
  className?: string;
}) {
  const pages = Array.from({ length: Math.min(totalPages, 5) }, (_, index) => {
    if (totalPages <= 5) return index + 1;
    if (page <= 3) return index + 1;
    if (page >= totalPages - 2) return totalPages - 4 + index;
    return page - 2 + index;
  });

  const start = total && pageSize ? Math.min(total, (page - 1) * pageSize + 1) : 0;
  const end = total && pageSize ? Math.min(total, page * pageSize) : 0;

  return (
    <div className={cn("flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", className)}>
      <p className="text-[11px] text-slate-400">
        {total !== undefined ? (
          <>
            Showing <span className="font-semibold text-slate-600">{start}–{end}</span> of{" "}
            <span className="font-semibold text-slate-600">{total}</span> records
          </>
        ) : (
          `Page ${page} of ${Math.max(1, totalPages)}`
        )}
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Previous page"
        >
          <ChevronLeft size={15} />
        </button>
        {pages.map((entry) => (
          <button
            key={entry}
            type="button"
            onClick={() => onChange(entry)}
            className={cn(
              "h-8 min-w-8 rounded-lg px-2 text-xs font-semibold transition",
              entry === page
                ? "bg-ink text-white shadow-sm"
                : "text-slate-500 hover:bg-slate-100",
            )}
          >
            {entry}
          </button>
        ))}
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Next page"
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}
