export default function ProgressScore({ label, value, max = 100, color = "blue" }) {
  const percent = Math.max(0, Math.min(100, (value / max) * 100));
  const barColor = color === "green" ? "bg-emerald-500" : color === "amber" ? "bg-amber-500" : "bg-blue-600";

  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs text-slate-500">
        <span>{label}</span>
        <span>{Number(value).toFixed(2)}</span>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-100">
        <div className={`h-2 rounded-full ${barColor}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
