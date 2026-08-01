"use client";

import { useMemo, useState } from "react";
import type { CadenceTouch } from "@/lib/supabase";
import { ArrowUpDown, ChevronDown, ChevronUp } from "lucide-react";

type AccountTableProps = {
  data: CadenceTouch[];
};

type SortKey = "account" | "Email" | "Phone" | "LinkedIn" | "total" | "completed";

export default function AccountTable({ data }: AccountTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("total");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const tableData = useMemo(() => {
    const grouped: Record<string, {
      account: string;
      Email: number;
      Phone: number;
      LinkedIn: number;
      total: number;
      completed: number;
      pending: number;
      skipped: number;
    }> = {};

    data.forEach((touch) => {
      const acct = touch.account;
      if (!grouped[acct]) {
        grouped[acct] = { account: acct, Email: 0, Phone: 0, LinkedIn: 0, total: 0, completed: 0, pending: 0, skipped: 0 };
      }
      grouped[acct][touch.channel]++;
      grouped[acct].total++;
      grouped[acct][touch.touch_status]++;
    });

    const rows = Object.values(grouped);
    rows.sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      return sortDir === "asc" ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number);
    });
    return rows;
  }, [data, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  const totals = useMemo(() => {
    return tableData.reduce(
      (acc, row) => ({
        Email: acc.Email + row.Email,
        Phone: acc.Phone + row.Phone,
        LinkedIn: acc.LinkedIn + row.LinkedIn,
        total: acc.total + row.total,
        completed: acc.completed + row.completed,
      }),
      { Email: 0, Phone: 0, LinkedIn: 0, total: 0, completed: 0 }
    );
  }, [tableData]);

  function SortHeader({ label, sortKey: key, align = "left" }: { label: string; sortKey: SortKey; align?: "left" | "right" | "center" }) {
    const isActive = sortKey === key;
    return (
      <th
        className="px-4 py-3 cursor-pointer select-none transition-colors hover:bg-white/5"
        style={{ textAlign: align }}
        onClick={() => toggleSort(key)}
      >
        <div className={`flex items-center gap-1 ${align === "right" ? "justify-end" : align === "center" ? "justify-center" : ""}`}>
          <span className={isActive ? "text-cyan-400" : ""} style={{ color: isActive ? undefined : "var(--text-secondary)" }}>
            {label}
          </span>
          {isActive ? (
            sortDir === "asc" ? <ChevronUp className="w-3 h-3 text-cyan-400" /> : <ChevronDown className="w-3 h-3 text-cyan-400" />
          ) : (
            <ArrowUpDown className="w-3 h-3 opacity-40" />
          )}
        </div>
      </th>
    );
  }

  return (
    <div
      className="rounded-xl p-6 border"
      style={{ background: "var(--bg-secondary)", borderColor: "var(--border)" }}
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Activities by Account</h2>
        <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
          {tableData.length} accounts
        </span>
      </div>

      {tableData.length === 0 ? (
        <div className="h-32 flex items-center justify-center">
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            No accounts in this date range
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                <SortHeader label="Account" sortKey="account" />
                <SortHeader label="Email" sortKey="Email" align="center" />
                <SortHeader label="Phone" sortKey="Phone" align="center" />
                <SortHeader label="LinkedIn" sortKey="LinkedIn" align="center" />
                <SortHeader label="Total" sortKey="total" align="right" />
                <SortHeader label="Completed" sortKey="completed" align="right" />
              </tr>
            </thead>
            <tbody>
              {tableData.map((row) => (
                <tr
                  key={row.account}
                  className="transition-colors hover:bg-white/5"
                  style={{ borderBottom: "1px solid var(--border)" }}
                >
                  <td className="px-4 py-3 font-medium">{row.account}</td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-flex items-center justify-center w-8 h-6 rounded text-xs font-semibold" style={{ background: "#06b6d420", color: "#06b6d4" }}>
                      {row.Email}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-flex items-center justify-center w-8 h-6 rounded text-xs font-semibold" style={{ background: "#10b98120", color: "#10b981" }}>
                      {row.Phone}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-flex items-center justify-center w-8 h-6 rounded text-xs font-semibold" style={{ background: "#0a66c220", color: "#5b8def" }}>
                      {row.LinkedIn}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-bold">{row.total}</td>
                  <td className="px-4 py-3 text-right">
                    <span style={{ color: row.completed === row.total ? "#22c55e" : "var(--text-secondary)" }}>
                      {row.completed}
                    </span>
                    <span className="text-xs" style={{ color: "var(--text-secondary)" }}> / {row.total}</span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ borderTop: "2px solid var(--border)" }}>
                <td className="px-4 py-3 font-bold text-xs uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
                  Totals
                </td>
                <td className="px-4 py-3 text-center font-bold" style={{ color: "#06b6d4" }}>{totals.Email}</td>
                <td className="px-4 py-3 text-center font-bold" style={{ color: "#10b981" }}>{totals.Phone}</td>
                <td className="px-4 py-3 text-center font-bold" style={{ color: "#5b8def" }}>{totals.LinkedIn}</td>
                <td className="px-4 py-3 text-right font-bold text-base">{totals.total}</td>
                <td className="px-4 py-3 text-right font-bold" style={{ color: "#22c55e" }}>{totals.completed}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
