"use client";

import { useMemo, useState } from "react";
import { formatCurrency } from "@/lib/utils";

export interface FeeChartDatum {
  label: string;
  collected: number;
  target: number;
}

export function FeeCollectionChart({ data, showTarget = true }: { data: FeeChartDatum[]; showTarget?: boolean }) {
  const [active, setActive] = useState<number | null>(data.length - 1);
  const maxValue = useMemo(() => {
    const maximum = Math.max(...data.map((entry) => (showTarget ? Math.max(entry.collected, entry.target) : entry.collected)), 1);
    const step = maximum > 100000 ? 25000 : maximum > 50000 ? 10000 : 5000;
    return Math.ceil(maximum / step) * step;
  }, [data, showTarget]);

  const width = 700;
  const height = 235;
  const padding = { top: 22, right: 16, bottom: 32, left: 48 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const groupWidth = chartWidth / Math.max(1, data.length);
  const barWidth = Math.min(19, groupWidth * 0.25);
  const gap = 5;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-[225px] w-full" role="img" aria-label="Monthly fee collection vs target">
        <defs>
          <linearGradient id="fee-bar-collected" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
        </defs>

        {[0, 1, 2, 3].map((grid) => {
          const y = padding.top + (chartHeight / 3) * grid;
          const value = maxValue - (maxValue / 3) * grid;
          return (
            <g key={grid}>
              <line x1={padding.left} y1={y} x2={width - padding.right} y2={y} stroke="#EEF2F7" strokeWidth="1" strokeDasharray="3 4" />
              <text x={padding.left - 9} y={y + 3.5} textAnchor="end" fontSize="8.5" fill="#94A3B8">
                {formatCurrency(value, true)}
              </text>
            </g>
          );
        })}

        {data.map((entry, index) => {
          const center = padding.left + groupWidth * index + groupWidth / 2;
          const collectedHeight = (entry.collected / maxValue) * chartHeight;
          const targetHeight = (entry.target / maxValue) * chartHeight;
          return (
            <g
              key={entry.label}
              onMouseEnter={() => setActive(index)}
              onMouseLeave={() => setActive(data.length - 1)}
            >
              <rect x={center - groupWidth / 2} y={padding.top} width={groupWidth} height={chartHeight} fill={active === index ? "#F8FAFC" : "transparent"} rx="6" />
              <rect
                x={center - barWidth - gap / 2}
                y={padding.top + chartHeight - targetHeight}
                width={barWidth}
                height={targetHeight}
                rx="3.5"
                fill="#E2E8F0"
                className="transition-all duration-500"
                opacity={showTarget ? 1 : 0}
              />
              <rect
                x={center + gap / 2}
                y={padding.top + chartHeight - collectedHeight}
                width={barWidth}
                height={Math.max(2, collectedHeight)}
                rx="3.5"
                fill="url(#fee-bar-collected)"
                className="transition-all duration-500"
              />
              {active === index && (
                <rect
                  x={center + gap / 2}
                  y={padding.top + chartHeight - collectedHeight}
                  width={barWidth}
                  height={Math.max(2, collectedHeight)}
                  rx="3.5"
                  fill="#0284C7"
                />
              )}
              <text x={center} y={height - 9} textAnchor="middle" fontSize="9" fill={active === index ? "#0F172A" : "#94A3B8"} fontWeight={active === index ? "700" : "500"}>
                {entry.label}
              </text>
            </g>
          );
        })}
        <line x1={padding.left} y1={padding.top + chartHeight} x2={width - padding.right} y2={padding.top + chartHeight} stroke="#E2E8F0" strokeWidth="1" />
      </svg>

      {active !== null && data[active] && (
        <div
          className="pointer-events-none absolute top-1 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-lg"
          style={{
            left: `${((padding.left + groupWidth * active + groupWidth / 2) / width) * 100}%`,
            transform: "translateX(-50%)",
          }}
        >
          <p className="text-[9px] font-semibold text-slate-400">{data[active].label} collections</p>
          <p className="mt-0.5 text-xs font-bold text-ink">{formatCurrency(data[active].collected)}</p>
          {showTarget && <p className="text-[9px] text-slate-400">Target {formatCurrency(data[active].target)}</p>}
        </div>
      )}
    </div>
  );
}
