type StatCardProps = {
  label: string;
  value: number;
  sublabel?: string;
  icon: React.ReactNode;
  color: string;
};

export default function StatCard({ label, value, sublabel, icon, color }: StatCardProps) {
  return (
    <div
      className="rounded-xl p-5 border transition-all hover:scale-[1.02]"
      style={{
        background: "var(--bg-secondary)",
        borderColor: "var(--border)",
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-medium uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
          {label}
        </span>
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center"
          style={{ background: `${color}20`, color }}
        >
          {icon}
        </div>
      </div>
      <div className="text-3xl font-bold mb-1">{value}</div>
      {sublabel && (
        <div className="text-xs" style={{ color: "var(--text-secondary)" }}>
          {sublabel}
        </div>
      )}
    </div>
  );
}
