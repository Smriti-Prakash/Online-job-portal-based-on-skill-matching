import { Building2, Briefcase, Sparkles } from "lucide-react";

export default function JobCard({ job, onApply, applying }) {
  return (
    <article className="card fade-in flex h-full flex-col gap-4 p-5 transition hover:-translate-y-1">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{job.job_title}</h3>
          <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
            <Building2 size={14} />
            {job.company_name}
          </p>
        </div>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{job.min_experience}+ yrs</span>
      </div>

      <p className="text-sm leading-relaxed text-slate-600">{job.job_description}</p>

      <p className="flex items-center gap-2 text-xs text-slate-500">
        <Sparkles size={14} />
        Required: {job.required_skills || "Not listed"}
      </p>

      <button
        disabled={Boolean(job.has_applied) || applying}
        onClick={() => onApply(job.job_id)}
        className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        <Briefcase size={16} />
        {job.has_applied ? "Applied" : applying ? "Applying..." : "Apply Now"}
      </button>
    </article>
  );
}
