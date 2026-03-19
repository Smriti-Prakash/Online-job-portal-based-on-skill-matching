import { BriefcaseBusiness, LogOut, UserRound } from "lucide-react";

export default function TopNav({ title, subtitle, role, onLogout }) {
  return (
    <header className="card fade-in mb-6 flex flex-col gap-4 px-5 py-4 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-blue-700">SkillMatch Portal</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">{title}</h1>
        <p className="text-sm text-slate-500">{subtitle}</p>
      </div>

      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-sm text-blue-700">
          <UserRound size={16} />
          {role}
        </span>
        <button
          onClick={onLogout}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:-translate-y-0.5 hover:border-blue-300 hover:text-blue-700"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </header>
  );
}
