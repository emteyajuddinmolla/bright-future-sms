"use client";

import { useMemo, useState } from "react";

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function buildSeries(total: number) {
  const increments = [16, 12, 19, 14, 22, 18, 26, 21, 28];
  const months = Array.from({ length: 9 }, (_, index) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (8 - index));
    return MONTH_NAMES[date.getMonth()];
  });
  const start = Math.max(120, total - increments.reduce((sum, value) => sum + value, 0));
  let running = start;
  return months.map((month, index) => {
    running += increments[index];
    return {
      month,
      value: Math.min(total, running - (index === 8 ? Math.max(0, running - total) : 0)),
      joined: increments[index],
    };
  });
}

export function EnrollmentChart({ total }: { total: number }) {
  const data = useMemo(() => buildSeries(total), [total]);
  const [active, setActive] = useState<number | null>(data.length - 1);

  const width = 700;
  const height = 228;
  const padding = { top: 20, right: 18, bottom: 34, left: 44 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const min = Math.floor((Math.min(...data.map((entry) => entry.value)) - 10) / 20) * 20;
  const max = Math.ceil((Math.max(...data.map((entry) => entry.value)) + 10) / 20) * 20;
  const range = Math.max(1, max - min);

  const points = data.map((entry, index) => ({
    ...entry,
    x: padding.left + (index / (data.length - 1)) * chartWidth,
    y: padding.top + chartHeight - ((entry.value - min) / range) * chartHeight,
  }));

  const linePath = points
    .map((point, index, list) => {
      if (index === 0) return `M ${point.x} ${point.y}`;
      const previous = list[index - 1];
      const controlX = (previous.x + point.x) / 2;
      return `C ${controlX} ${previous.y}, ${controlX} ${point.y}, ${point.x} ${point.y}`;
    })
    .join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${padding.top + chartHeight} L ${points[0].x} ${padding.top + chartHeight} Z`;

  const activePoint = active !== null ? points[active] : null;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-[220px] w-full sm:h-[235px]"
        role="img"
        aria-label="Student enrollment trend over the last nine months"
        onMouseLeave={() => setActive(data.length - 1)}
      >
        <defs>
          <linearGradient id="enrollment-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.24" />
            <stop offset="80%" stopColor="#38BDF8" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {[0, 1, 2, 3].map((grid) => {
          const y = padding.top + (chartHeight / 3) * grid;
          const label = Math.round(max - (range / 3) * grid);
          return (
            <g key={grid}>
              <line x1={padding.left} y1={y} x2={width - padding.right} y2={y} stroke="#EEF2F7" strokeWidth="1" strokeDasharray="3 4" />
              <text x={padding.left - 10} y={y + 3.5} textAnchor="end" fontSize="9" fill="#94A3B8">
                {label}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="url(#enrollment-area)" />
        <path d={linePath} fill="none" stroke="#0EA5E9" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />

        {points.map((point, index) => (
          <g key={point.month}>
            <rect
              x={point.x - chartWidth / (data.length * 2)}
              y={padding.top}
              width={chartWidth / data.length}
              height={chartHeight}
              fill="transparent"
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              tabIndex={0}
              role="button"
              aria-label={`${point.month}: ${point.value} students`}
            />
            {active === index && (
              <>
                <line x1={point.x} y1={padding.top} x2={point.x} y2={padding.top + chartHeight} stroke="#BAE6FD" strokeWidth="1" strokeDasharray="3 3" />
                <circle cx={point.x} cy={point.y} r="8" fill="#E0F2FE" />
              </>
            )}
            <circle
              cx={point.x}
              cy={point.y}
              r={active === index ? 4.2 : 2.6}
              fill="#fff"
              stroke="#0EA5E9"
              strokeWidth="2"
              className="transition-all"
            />
            <text x={point.x} y={height - 9} textAnchor="middle" fontSize="9.5" fill={active === index ? "#0F172A" : "#94A3B8"} fontWeight={active === index ? "700" : "500"}>
              {point.month}
            </text>
          </g>
        ))}
      </svg>

      {activePoint && (
        <div
          className="pointer-events-none absolute -translate-x-1/2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 shadow-lg"
          style={{
            left: `${(activePoint.x / width) * 100}%`,
            top: `${(activePoint.y / height) * 100 - 3}%`,
            transform: "translate(-50%, -100%)",
          }}
        >
          <p className="text-[9px] font-semibold text-slate-400">{activePoint.month} 2026</p>
          <p className="text-xs font-bold text-ink">{activePoint.value} students</p>
          <p className="text-[9px] font-medium text-emerald-600">+{activePoint.joined} admissions</p>
        </div>
      )}
    </div>
  );
}
