type DateRangePickerProps = {
  startDate: string;
  endDate: string;
  onStartChange: (date: string) => void;
  onEndChange: (date: string) => void;
};

export default function DateRangePicker({
  startDate,
  endDate,
  onStartChange,
  onEndChange,
}: DateRangePickerProps) {
  const presets = [
    { label: "Today", getRange: () => {
      const today = new Date().toISOString().split("T")[0];
      return { start: today, end: today };
    }},
    { label: "This Week", getRange: () => getWeekRange(0) },
    { label: "Last Week", getRange: () => getWeekRange(-1) },
    { label: "Last 2 Weeks", getRange: () => getWeekRange(-1, 0, 14) },
    { label: "Last 30 Days", getRange: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 29);
      return { start: start.toISOString().split("T")[0], end: end.toISOString().split("T")[0] };
    }},
  ];

  function getWeekRange(offsetWeeks: number, endOffsetWeeks = offsetWeeks, spanDays = 7) {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - dayOfWeek + 1 + offsetWeeks * 7);
    const end = new Date(monday);
    end.setDate(monday.getDate() + spanDays - 1);
    return {
      start: monday.toISOString().split("T")[0],
      end: end.toISOString().split("T")[0],
    };
  }

  function applyPreset(getRange: () => { start: string; end: string }) {
    const { start, end } = getRange();
    onStartChange(start);
    onEndChange(end);
  }

  return (
    <div
      className="rounded-xl p-4 border"
      style={{ background: "var(--bg-secondary)", borderColor: "var(--border)" }}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
              From
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => onStartChange(e.target.value)}
              className="rounded-lg px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-cyan-500/50"
              style={{
                background: "var(--bg-tertiary)",
                borderColor: "var(--border)",
                color: "var(--text-primary)",
              }}
            />
          </div>
          <span style={{ color: "var(--text-secondary)" }}>—</span>
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
              To
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => onEndChange(e.target.value)}
              className="rounded-lg px-3 py-2 text-sm border outline-none focus:ring-2 focus:ring-cyan-500/50"
              style={{
                background: "var(--bg-tertiary)",
                borderColor: "var(--border)",
                color: "var(--text-primary)",
              }}
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {presets.map((preset) => (
            <button
              key={preset.label}
              onClick={() => applyPreset(preset.getRange)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-all hover:scale-105"
              style={{
                background: "var(--bg-tertiary)",
                borderColor: "var(--border)",
                color: "var(--text-secondary)",
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
