"use client";

import { useMemo } from "react";
import type { CadenceTouch } from "@/lib/supabase";
import { TrendingUp, TrendingDown, Minus, Mail, Phone, CheckCircle } from "lucide-react";

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

type WeekComparisonProps = {
  currentData: CadenceTouch[];
  prevData: CadenceTouch[];
  loading: boolean;
};

export default function WeekComparison({ currentData, prevData, loading }: WeekComparisonProps) {
  const comparison = useMemo(() => {
    function calcStats(items: CadenceTouch[]) {
      const byChannel = { Email: 0, Phone: 0, LinkedIn: 0 };
      let completed = 0;
      items.forEach((t) => {
        if (byChannel[t.channel as keyof typeof byChannel] !== undefined) {
          byChannel[t.channel as keyof typeof byChannel]++;
        }
        if (t.touch_status === "completed") completed++;
      });
      return { ...byChannel, total: items.length, completed };
    }

    const current = calcStats(currentData);
    const previous = calcStats(prevData);

    const metrics: {
      label: string;
      current: number;
      previous: number;
      icon: React.ReactNode;
      color: string;
    }[] = [
      { label: "Total Touches", current: current.total, previous: previous.total, icon: <TrendingUp className="w-4 h-4" />, color: "#a78bfa" },
      { label: "Emails", current: current.Email, previous: previous.Email, icon: <Mail className="w-4 h-4" />, color: "#06b6d4" },
      { label: "Phone", current: current.Phone, previous: previous.Phone, icon: <Phone className="w-4 h-4" />, color: "#10b981" },
      { label: "LinkedIn", current: current.LinkedIn, previous: previous.LinkedIn, icon: <LinkedinIcon className="w-4 h-4" />, color: "#0a66c2" },
      { label: "Completed", current: current.completed, previous: previous.completed, icon: <CheckCircle className="w-4 h-4" />, color: "#22c55e" },
    ];

    return metrics.map((m) => {
      const diff = m.current - m.previous;
      const pctChange = m.previous === 0 ? (m.current > 0 ? 100 : 0) : Math.round((diff / m.previous) * 100);
      return { ...m, diff, pctChange };
    });
  }, [currentData, prevData]);

  function TrendIcon({ diff }: { diff: number }) {
    if (diff > 0) return <TrendingUp className="w-3.5 h-3.5 text-green-400" />;
    if (diff < 0) return <TrendingDown className="w-3.5 h-3.5 text-red-400" />;
    return <Minus className="w-3.5 h-3.5" style={{ color: "var(--text-secondary)" }} />;
  }

  return (
    <div
      className="rounded-xl p-6 border mb-6"
      style={{ background: "var(--bg-secondary)", borderColor: "var(--border)" }}
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Week-over-Week Comparison</h2>
        <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
          This period vs previous period
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {comparison.map((metric) => (
          <div
            key={metric.label}
            className="rounded-lg p-4"
            style={{ background: "var(--bg-tertiary)" }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div
                className="w-7 h-7 rounded-md flex items-center justify-center"
                style={{ background: `${metric.color}20`, color: metric.color }}
              >
                {metric.icon}
              </div>
              <span className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
                {metric.label}
              </span>
            </div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-2xl font-bold">{metric.current}</span>
              <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
                vs {metric.previous}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <TrendIcon diff={metric.diff} />
              <span
                className="text-xs font-semibold"
                style={{
                  color: metric.diff > 0 ? "#22c55e" : metric.diff < 0 ? "#ef4444" : "var(--text-secondary)",
                }}
              >
                {metric.diff > 0 ? "+" : ""}{metric.diff} ({metric.pctChange > 0 ? "+" : ""}{metric.pctChange}%)
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
