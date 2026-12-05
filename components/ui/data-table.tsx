import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  className?: string;
  headerClassName?: string;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  onRowClick,
  loading,
  skeletonRows = 6,
  emptyTitle = "No records found",
  emptyDescription = "Try changing your filters or search terms.",
  footer,
  className,
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  loading?: boolean;
  skeletonRows?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("overflow-hidden", className)}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="border-y border-slate-100 bg-slate-50/70">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(
                    "whitespace-nowrap px-5 py-3 text-[10px] font-bold uppercase tracking-[0.09em] text-slate-400",
                    column.headerClassName,
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading
              ? Array.from({ length: skeletonRows }).map((_, index) => (
                  <tr key={index}>
                    {columns.map((column) => (
                      <td key={column.key} className="px-5 py-4">
                        <div className="h-3 animate-pulse rounded bg-slate-100" style={{ width: `${55 + (index * 13) % 35}%` }} />
                      </td>
                    ))}
                  </tr>
                ))
              : rows.map((row) => (
                  <tr
                    key={rowKey(row)}
                    onClick={() => onRowClick?.(row)}
                    className={cn(
                      "group bg-white transition-colors",
                      onRowClick && "cursor-pointer hover:bg-sky-50/40",
                    )}
                  >
                    {columns.map((column) => (
                      <td key={column.key} className={cn("px-5 py-3.5 text-sm text-slate-600", column.className)}>
                        {column.cell(row)}
                      </td>
                    ))}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
      {!loading && rows.length === 0 && (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Inbox size={20} />
          </span>
          <p className="font-display text-sm font-bold text-slate-700">{emptyTitle}</p>
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-400">{emptyDescription}</p>
        </div>
      )}
      {footer && <div className="border-t border-slate-100 bg-white px-5 py-3">{footer}</div>}
    </div>
  );
}
