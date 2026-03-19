import { useEffect, useState } from "react";
import { Filter } from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../state/AuthContext";
import JobCard from "../components/JobCard";

export default function JobListingPage() {
  const { auth } = useAuth();
  const [filters, setFilters] = useState({ experience: "", company: "", skill: "", candidate_id: "" });
  const [jobs, setJobs] = useState([]);

  const loadJobs = async () => {
    if (!auth.token) return;
    const rows = await api.listJobs(filters, auth.token);
    setJobs(rows);
  };

  useEffect(() => {
    loadJobs();
  }, []);

  return (
    <div className="mx-auto w-full max-w-7xl p-4 md:p-8">
      <div className="card mb-5 p-5">
        <h2 className="mb-3 text-xl font-semibold">Job Listing</h2>
        <div className="grid gap-3 md:grid-cols-4">
          <input className="rounded-lg border border-slate-200 px-3 py-2" placeholder="Experience" value={filters.experience} onChange={(e) => setFilters((prev) => ({ ...prev, experience: e.target.value }))} />
          <input className="rounded-lg border border-slate-200 px-3 py-2" placeholder="Company" value={filters.company} onChange={(e) => setFilters((prev) => ({ ...prev, company: e.target.value }))} />
          <input className="rounded-lg border border-slate-200 px-3 py-2" placeholder="Skill" value={filters.skill} onChange={(e) => setFilters((prev) => ({ ...prev, skill: e.target.value }))} />
          <input className="rounded-lg border border-slate-200 px-3 py-2" placeholder="Candidate ID (for apply state)" value={filters.candidate_id} onChange={(e) => setFilters((prev) => ({ ...prev, candidate_id: e.target.value }))} />
        </div>
        <button onClick={loadJobs} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
          <Filter size={14} /> Filter Jobs
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {jobs.map((job) => (
          <JobCard key={job.job_id} job={job} onApply={() => {}} applying={false} />
        ))}
      </div>
    </div>
  );
}
