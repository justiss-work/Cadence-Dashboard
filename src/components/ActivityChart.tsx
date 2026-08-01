"use client";

import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { CadenceTouch } from "@/lib/supabase";

type ActivityChartProps = {
  data: CadenceTouch[];
};

const CHANNEL_COLORS: Record<string, string> = {
  Email: "#06b6d4",
  Phone: "#10b981",
  LinkedIn: "#0a66c2",
};

export default function ActivityChart({ data }: ActivityChartProps) {
  const chartData = useMemo(() => {
    type DayData = { Email: number; Phone: number; LinkedIn: number; date: string };
    const grouped: Record<string, DayData> = {};

    data.forEach((touch) => {
      const date = touch.due_date;
      if (!grouped[date]) {
        grouped[date] = { Email: 0, Phone: 0, LinkedIn: 0, date };
      }
      const ch = touch.channel as keyof Omit<DayData, "date">;
      if (grouped[date][ch] !== undefined) {
        grouped[date][ch]++;
      }
    });

    return Object.values(grouped).sort((a, b) =>
      a.date.localeCompare(b.date)
    );
  }, [data]);

  const totals = useMemo(() => {
    return {
      Email: chartData.reduce((sum, d) => sum + d.Email, 0),
      Phone: chartData.reduce((sum, d) => sum + d.Phone, 0),
      LinkedIn: chartData.reduce((sum, d) => sum + d.LinkedIn, 0),
    };
  }, [chartData]);

  function formatDate(dateStr: string) {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-US", { weekday: "short", month: "numeric", day: "numeric" });
  }

  return (
    <div
      className="rounded-xl p-6 border mb-6"
      style={{ background: "var(--bg-secondary)", borderColor: "var(--border)" }}
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Activity by Day</h2>
        <div className="flex gap-4 text-xs">
          {Object.entries(totals).map(([channel, count]) => (
            <div key={channel} className="flex items-center gap-1.5">
              <div
                className="w-3 h-3 rounded-sm"
                style={{ background: CHANNEL_COLORS[channel] }}
              />
              <span style={{ color: "var(--text-secondary)" }}>{channel}:</span>
              <span className="font-semibold">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="h-64 flex items-center justify-center">
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            No activity in this date range
          </p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={chartData} barGap={2} barCategoryGap="20%">
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a35" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={formatDate}
              tick={{ fill: "#9090a0", fontSize: 11 }}
              axisLine={{ stroke: "#2a2a35" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#9090a0", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                background: "#1a1a24",
                border: "1px solid #2a2a35",
                borderRadius: "8px",
                fontSize: "12px",
              }}
              labelStyle={{ color: "#f0f0f5", fontWeight: 600 }}
              labelFormatter={(label) => formatDate(String(label))}
              cursor={{ fill: "#2a2a3540" }}
            />
            <Legend
              wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
              iconType="square"
            />
            <Bar dataKey="Email" fill={CHANNEL_COLORS.Email} radius={[4, 4, 0, 0]} />
            <Bar dataKey="Phone" fill={CHANNEL_COLORS.Phone} radius={[4, 4, 0, 0]} />
            <Bar dataKey="LinkedIn" fill={CHANNEL_COLORS.LinkedIn} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
