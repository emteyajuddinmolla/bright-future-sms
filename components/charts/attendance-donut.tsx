import { cn } from "@/lib/utils";

const segments = [
  { key: "present", label: "Present", color: "#10B981", dot: "bg-emerald-500" },
  { key: "late", label: "Late", color: "#F59E0B", dot: "bg-amber-400" },
  { key: "leave", label: "On leave", color: "#38BDF8", dot: "bg-sky-400" },
  { key: "absent", label: "Absent", color: "#F43F5E", dot: "bg-rose-500" },
] as const;

export function AttendanceDonut({
  present,
  late,
  leave,
  absent,
  size = "md",
  showLegend = true,
}: {
  present: number;
  late: number;
  leave: number;
  absent: number;
  size?: "sm" | "md";
  showLegend?: boolean;
}) {
  const total = Math.max(1, present + late + leave + absent);
  const attendedPercentage = Math.round(((present + late) / total) * 1000) / 10;

  let cursor = 0;
  const gradientStops = segments
    .map((segment) => {
      const count = segment.key === "present" ? present : segment.key === "late" ? late : segment.key === "leave" ? leave : absent;
      const start = cursor;
      cursor += (count / total) * 100;
      return `${segment.color} ${start}% ${cursor}%`;
    })
    .join(", ");

  return (
    <div className={cn("flex items-center gap-5", !showLegend && "justify-center")}>
      <div
        className={cn(
          "relative flex shrink-0 items-center justify-center rounded-full",
          size === "sm" ? "h-[112px] w-[112px]" : "h-[138px] w-[138px]",
        )}
        style={{ background: `conic-gradient(from -90deg, ${gradientStops})` }}
      >
        <div className="absolute inset-[13px] rounded-full bg-white" />
        <div className="relative text-center">
          <p className="font-display text-[1.42rem] font-extrabold leading-none tracking-[-0.04em] text-ink">
            {attendedPercentage}%
          </p>
          <p className="mt-1 text-[9px] font-medium uppercase tracking-[0.08em] text-slate-400">attendance</p>
        </div>
      </div>
      {showLegend && (
        <div className="min-w-0 flex-1 space-y-2">
          {segments.map((segment) => {
            const count = segment.key === "present" ? present : segment.key === "late" ? late : segment.key === "leave" ? leave : absent;
            return (
              <div key={segment.key} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className={cn("h-1.5 w-1.5 rounded-full", segment.dot)} />
                  <span className="text-[11px] font-medium text-slate-500">{segment.label}</span>
                </div>
                <span className="text-[11px] font-semibold text-slate-700">{count}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
