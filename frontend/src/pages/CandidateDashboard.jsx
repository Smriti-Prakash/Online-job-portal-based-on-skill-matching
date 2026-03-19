import { useEffect, useMemo, useState } from "react";
import { Search, Plus } from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../state/AuthContext";
import TopNav from "../components/TopNav";
import JobCard from "../components/JobCard";

export default function CandidateDashboard() {
  const { auth, logout } = useAuth();
  const [candidate, setCandidate] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [filters, setFilters] = useState({ experience: "", company: "", skill: "" });
  const [skillForm, setSkillForm] = useState({ candidate_id: "", skill_id: "", proficiency_level: 5 });
  const [busyJobId, setBusyJobId] = useState(null);
  const [message, setMessage] = useState("");

  const candidateId = useMemo(() => candidate?.candidate_id || "", [candidate]);

  async function loadProfileAndJobs() {
    if (!auth?.token || !auth?.user?.user_id) return;

    const profile = await api.getCandidate(auth.user.user_id, auth.token).catch(() => null);
    if (profile) {
      setCandidate(profile);
      setSkillForm((prev) => ({ ...prev, candidate_id: profile.candidate_id }));
      const jobsData = await api.listJobs({ ...filters, candidate_id: profile.candidate_id }, auth.token);
      setJobs(jobsData);
    }
  }

  useEffect(() => {
    loadProfileAndJobs();
  }, []);

  const apply = async (jobId) => {
    setBusyJobId(jobId);
    setMessage("");
    try {
      await api.applyForJob({ candidate_id: candidateId, job_id: jobId }, auth.token);
      setMessage("Application submitted successfully.");
      await loadProfileAndJobs();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusyJobId(null);
    }
  };

  const saveSkill = async (event) => {
    event.preventDefault();
    setMessage("");

    try {
      await api.saveCandidateSkill(
        {
          ...skillForm,
          candidate_id: Number(skillForm.candidate_id),
          skill_id: Number(skillForm.skill_id),
          proficiency_level: Number(skillForm.proficiency_level)
        },
        auth.token
      );
      setMessage("Skill updated successfully.");
      await loadProfileAndJobs();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const applyFilters = async (event) => {
    event.preventDefault();
    if (!candidateId) return;
    const jobsData = await api.listJobs({ ...filters, candidate_id: candidateId }, auth.token);
    setJobs(jobsData);
  };

  return (
    <div className="mx-auto min-h-screen w-full max-w-7xl p-4 md:p-8">
      <TopNav title="Candidate Dashboard" subtitle="Manage profile, skills and apply to jobs" role="Candidate" onLogout={logout} />

      {candidate && (
        <section className="card fade-in mb-6 grid gap-4 p-5 md:grid-cols-3">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-slate-400">Profile</p>
            <h2 className="mt-1 text-lg font-semibold">{candidate.full_name || "Candidate"}</h2>
            <p className="text-sm text-slate-500">{candidate.email}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-slate-400">Experience</p>
            <h3 className="mt-1 text-lg font-semibold">{candidate.experience_years} years</h3>
            <p className="text-sm text-slate-500">Education: {candidate.education || "Not set"}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-slate-400">Skills</p>
            <p className="mt-1 text-sm text-slate-600">{candidate.skills?.map((s) => `${s.skill_name}(${s.proficiency_level})`).join(", ") || "No skills added"}</p>
          </div>
        </section>
      )}

      <section className="mb-6 grid gap-4 lg:grid-cols-2">
        <form onSubmit={saveSkill} className="card fade-in space-y-3 p-5">
          <h3 className="text-lg font-semibold">Add or Update Skill</h3>
          <div className="grid gap-3 md:grid-cols-2">
            <input className="rounded-lg border border-slate-200 px-3 py-2" placeholder="Skill ID" value={skillForm.skill_id} onChange={(e) => setSkillForm((prev) => ({ ...prev, skill_id: e.target.value }))} required />
            <input className="rounded-lg border border-slate-200 px-3 py-2" type="number" min="1" max="10" placeholder="Proficiency 1-10" value={skillForm.proficiency_level} onChange={(e) => setSkillForm((prev) => ({ ...prev, proficiency_level: e.target.value }))} required />
          </div>
          <button className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"><Plus size={15} /> Save Skill</button>
        </form>

        <form onSubmit={applyFilters} className="card fade-in space-y-3 p-5">
          <h3 className="text-lg font-semibold">Filter Jobs</h3>
          <div className="grid gap-3 md:grid-cols-3">
            <input className="rounded-lg border border-slate-200 px-3 py-2" placeholder="Experience" value={filters.experience} onChange={(e) => setFilters((prev) => ({ ...prev, experience: e.target.value }))} />
            <input className="rounded-lg border border-slate-200 px-3 py-2" placeholder="Company" value={filters.company} onChange={(e) => setFilters((prev) => ({ ...prev, company: e.target.value }))} />
            <input className="rounded-lg border border-slate-200 px-3 py-2" placeholder="Skill" value={filters.skill} onChange={(e) => setFilters((prev) => ({ ...prev, skill: e.target.value }))} />
          </div>
          <button className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700"><Search size={15} /> Apply Filters</button>
        </form>
      </section>

      {message && <p className="mb-4 rounded-lg bg-blue-50 px-4 py-2 text-sm text-blue-700">{message}</p>}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {jobs.map((job) => (
          <JobCard key={job.job_id} job={job} onApply={apply} applying={busyJobId === job.job_id} />
        ))}
      </section>

      <section className="card mt-6 p-5">
        <h3 className="mb-3 text-lg font-semibold">Applied Jobs</h3>
        <div className="space-y-2 text-sm text-slate-600">
          {(candidate?.applications || []).map((item) => (
            <div key={item.application_id} className="rounded-lg bg-slate-50 px-3 py-2">
              {item.job_title} at {item.company_name} - {item.status}
            </div>
          ))}
          {(candidate?.applications || []).length === 0 && <p>No applications yet.</p>}
        </div>
      </section>
    </div>
  );
}
