"use client";

import { useState, useEffect, useMemo } from "react";
import { supabase, type CadenceTouch } from "@/lib/supabase";
import DateRangePicker from "@/components/DateRangePicker";
import ActivityChart from "@/components/ActivityChart";
import AccountTable from "@/components/AccountTable";
import WeekComparison from "@/components/WeekComparison";
import StatCard from "@/components/StatCard";
import { Activity, Mail, Phone, TrendingUp } from "lucide-react";

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

export default function Dashboard() {
  const [data, setData] = useState<CadenceTouch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"completed" | "all">("completed");

  const today = new Date();
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - today.getDay() + 1);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);

  const [startDate, setStartDate] = useState(weekStart.toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState(weekEnd.toISOString().split("T")[0]);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);
      let query = supabase.from("cadence_touches").select("*");

      if (statusFilter === "completed") {
        query = query
          .not("completed_date", "is", null)
          .gte("completed_date", startDate)
          .lte("completed_date", endDate)
          .order("completed_date", { ascending: true });
      } else {
        query = query
          .gte("due_date", startDate)
          .lte("due_date", endDate)
          .order("due_date", { ascending: true });
      }

      const { data, error } = await query;

      if (error) {
        setError(error.message);
      } else {
        setData(data as CadenceTouch[]);
      }
      setLoading(false);
    }
    fetchData();
  }, [startDate, endDate, statusFilter]);

  // When in completed mode, use completed_date as the display date;
  // when in all mode, use due_date. Normalize so downstream components
  // can always use due_date as the date field.
  const filteredData = useMemo(() => {
    if (statusFilter === "completed") {
      return data
        .filter((t) => t.touch_status === "completed" && t.completed_date)
        .map((t) => ({ ...t, due_date: t.completed_date! }));
    }
    return data;
  }, [data, statusFilter]);

  const stats = useMemo(() => {
    const completed = filteredData.filter((t) => t.touch_status === "completed");
    const pending = filteredData.filter((t) => t.touch_status === "pending");
    const skipped = filteredData.filter((t) => t.touch_status === "skipped");

    const byChannel = {
      Email: { completed: 0, pending: 0, skipped: 0, total: 0 },
      Phone: { completed: 0, pending: 0, skipped: 0, total: 0 },
      LinkedIn: { completed: 0, pending: 0, skipped: 0, total: 0 },
    };

    filteredData.forEach((t) => {
      const ch = t.channel;
      if (byChannel[ch]) {
        byChannel[ch][t.touch_status]++;
        byChannel[ch].total++;
      }
    });

    return {
      total: filteredData.length,
      completed: completed.length,
      pending: pending.length,
      skipped: skipped.length,
      byChannel,
    };
  }, [filteredData]);

  const prevWeekData = useMemo(() => {
    const prevStart = new Date(startDate);
    prevStart.setDate(prevStart.getDate() - 7);
    const prevEnd = new Date(endDate);
    prevEnd.setDate(prevEnd.getDate() - 7);
    return { start: prevStart.toISOString().split("T")[0], end: prevEnd.toISOString().split("T")[0] };
  }, [startDate, endDate]);

  const [prevData, setPrevData] = useState<CadenceTouch[]>([]);

  useEffect(() => {
    async function fetchPrev() {
      let query = supabase.from("cadence_touches").select("*");

      if (statusFilter === "completed") {
        query = query
          .not("completed_date", "is", null)
          .gte("completed_date", prevWeekData.start)
          .lte("completed_date", prevWeekData.end);
      } else {
        query = query
          .gte("due_date", prevWeekData.start)
          .lte("due_date", prevWeekData.end);
      }

      const { data } = await query;
      if (data) setPrevData(data as CadenceTouch[]);
    }
    fetchPrev();
  }, [prevWeekData.start, prevWeekData.end, statusFilter]);

  const filteredPrevData = useMemo(() => {
    if (statusFilter === "completed") {
      return prevData
        .filter((t) => t.touch_status === "completed" && t.completed_date)
        .map((t) => ({ ...t, due_date: t.completed_date! }));
    }
    return prevData;
  }, [prevData, statusFilter]);

  if (loading && data.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-t-cyan-400 border-r-cyan-400 border-b-transparent border-l-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Loading activity data...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center max-w-md">
          <p className="text-red-400 font-medium mb-2">Failed to load data</p>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>{error}</p>
          <p className="text-xs mt-4" style={{ color: "var(--text-secondary)" }}>
            Check that RLS policies allow anonymous reads on cadence_touches.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #06b6d4, #0a66c2)" }}
          >
            <Activity className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Cadence Dashboard</h1>
        </div>
        <p className="text-sm ml-13" style={{ color: "var(--text-secondary)" }}>
          Outbound sales activity tracker
        </p>
      </div>

      {/* Date Range Picker + Status Filter */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between mb-6">
        <DateRangePicker
          startDate={startDate}
          endDate={endDate}
          onStartChange={setStartDate}
          onEndChange={setEndDate}
        />
        <div className="flex gap-1 rounded-lg p-1" style={{ background: "var(--bg-tertiary)" }}>
          <button
            onClick={() => setStatusFilter("completed")}
            className="px-4 py-1.5 rounded-md text-xs font-semibold transition-all"
            style={{
              background: statusFilter === "completed" ? "linear-gradient(135deg, #06b6d4, #0a66c2)" : "transparent",
              color: statusFilter === "completed" ? "#fff" : "var(--text-secondary)",
            }}
          >
            Completed
          </button>
          <button
            onClick={() => setStatusFilter("all")}
            className="px-4 py-1.5 rounded-md text-xs font-semibold transition-all"
            style={{
              background: statusFilter === "all" ? "linear-gradient(135deg, #06b6d4, #0a66c2)" : "transparent",
              color: statusFilter === "all" ? "#fff" : "var(--text-secondary)",
            }}
          >
            All Touches
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Total Touches"
          value={stats.total}
          sublabel={statusFilter === "completed" ? "completed" : `${stats.completed} completed`}
          icon={<Activity className="w-5 h-5" />}
          color="#a78bfa"
        />
        <StatCard
          label="Emails"
          value={stats.byChannel.Email.total}
          sublabel={statusFilter === "completed" ? "completed" : `${stats.byChannel.Email.completed} completed`}
          icon={<Mail className="w-5 h-5" />}
          color="#06b6d4"
        />
        <StatCard
          label="Phone Calls"
          value={stats.byChannel.Phone.total}
          sublabel={statusFilter === "completed" ? "completed" : `${stats.byChannel.Phone.completed} completed`}
          icon={<Phone className="w-5 h-5" />}
          color="#10b981"
        />
        <StatCard
          label="LinkedIn"
          value={stats.byChannel.LinkedIn.total}
          sublabel={statusFilter === "completed" ? "completed" : `${stats.byChannel.LinkedIn.completed} completed`}
          icon={<LinkedinIcon className="w-5 h-5" />}
          color="#0a66c2"
        />
      </div>

      {/* Week-over-Week Comparison */}
      <WeekComparison
        currentData={filteredData}
        prevData={filteredPrevData}
        loading={loading}
      />

      {/* Activity Chart */}
      <ActivityChart data={filteredData} />

      {/* Account Table */}
      <AccountTable data={filteredData} />
    </div>
  );
}
