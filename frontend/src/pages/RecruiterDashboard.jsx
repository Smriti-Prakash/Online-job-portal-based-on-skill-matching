import { useState } from "react";
import { Trophy, Users } from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../state/AuthContext";
import TopNav from "../components/TopNav";
import ProgressScore from "../components/ProgressScore";

export default function RecruiterDashboard() {
  const { auth, logout } = useAuth();
  const [jobForm, setJobForm] = useState({
    recruiter_id: "",
    job_title: "",
    min_experience: "",
    job_description: "",
    required_skills: [{ skill_id: "", importance_weight: "" }]
  });
  const [jobId, setJobId] = useState("");
  const [applicants, setApplicants] = useState([]);
  const [scores, setScores] = useState([]);
  const [message, setMessage] = useState("");

  const addSkillRow = () => {
    setJobForm((prev) => ({
      ...prev,
      required_skills: [...prev.required_skills, { skill_id: "", importance_weight: "" }]
    }));
  };

  const updateSkillRow = (index, key, value) => {
    setJobForm((prev) => ({
      ...prev,
      required_skills: prev.required_skills.map((item, i) => (i === index ? { ...item, [key]: value } : item))
    }));
  };

  const submitJob = async (event) => {
    event.preventDefault();
    setMessage("");

    try {
      const payload = {
        ...jobForm,
        recruiter_id: Number(jobForm.recruiter_id),
        min_experience: Number(jobForm.min_experience),
        required_skills: jobForm.required_skills
          .filter((item) => item.skill_id && item.importance_weight)
          .map((item) => ({ skill_id: Number(item.skill_id), importance_weight: Number(item.importance_weight) }))
      };

      const result = await api.postJob(payload, auth.token);
      setJobId(String(result.job_id));
      setMessage(`Job posted with ID ${result.job_id}`);
    } catch (error) {
      setMessage(error.message);
    }
  };

  const loadApplicantsAndScores = async () => {
    if (!jobId) return;
    try {
      const [applicantsResult, scoresResult] = await Promise.all([
        api.getApplicants(jobId, auth.token),
        api.getMatchScores(jobId, auth.token)
      ]);
      setApplicants(applicantsResult);
      setScores(scoresResult);
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="mx-auto min-h-screen w-full max-w-7xl p-4 md:p-8">
      <TopNav title="Recruiter Dashboard" subtitle="Post jobs and review ranked candidates" role="Recruiter" onLogout={logout} />

      <section className="mb-6 grid gap-4 lg:grid-cols-2">
        <form onSubmit={submitJob} className="card fade-in space-y-3 p-5">
          <h2 className="text-lg font-semibold">Post a Job</h2>
          <input className="w-full rounded-lg border border-slate-200 px-3 py-2" placeholder="Recruiter ID" value={jobForm.recruiter_id} onChange={(e) => setJobForm((prev) => ({ ...prev, recruiter_id: e.target.value }))} required />
          <input className="w-full rounded-lg border border-slate-200 px-3 py-2" placeholder="Job title" value={jobForm.job_title} onChange={(e) => setJobForm((prev) => ({ ...prev, job_title: e.target.value }))} required />
          <input className="w-full rounded-lg border border-slate-200 px-3 py-2" type="number" placeholder="Min experience" value={jobForm.min_experience} onChange={(e) => setJobForm((prev) => ({ ...prev, min_experience: e.target.value }))} required />
          <textarea className="w-full rounded-lg border border-slate-200 px-3 py-2" placeholder="Job description" value={jobForm.job_description} onChange={(e) => setJobForm((prev) => ({ ...prev, job_description: e.target.value }))} rows={4} required />

          <div className="space-y-2 rounded-lg bg-slate-50 p-3">
            <p className="text-sm font-medium text-slate-700">Required Skills (skill_id and weight)</p>
            {jobForm.required_skills.map((item, index) => (
              <div key={index} className="grid grid-cols-2 gap-2">
                <input className="rounded-lg border border-slate-200 px-3 py-2" placeholder="Skill ID" value={item.skill_id} onChange={(e) => updateSkillRow(index, "skill_id", e.target.value)} />
                <input className="rounded-lg border border-slate-200 px-3 py-2" placeholder="Importance" value={item.importance_weight} onChange={(e) => updateSkillRow(index, "importance_weight", e.target.value)} />
              </div>
            ))}
            <button type="button" onClick={addSkillRow} className="rounded-lg bg-white px-3 py-2 text-sm font-medium text-blue-700">+ Add skill row</button>
          </div>

          <button className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Publish Job</button>
        </form>

        <div className="card fade-in space-y-3 p-5">
          <h2 className="text-lg font-semibold">Applicants and Match Scores</h2>
          <div className="flex gap-2">
            <input className="w-full rounded-lg border border-slate-200 px-3 py-2" placeholder="Job ID" value={jobId} onChange={(e) => setJobId(e.target.value)} />
            <button onClick={loadApplicantsAndScores} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Load</button>
          </div>

          <div className="space-y-2 text-sm text-slate-600">
            <p className="inline-flex items-center gap-2 font-medium text-slate-700"><Users size={15} /> Applicants</p>
            {applicants.map((item) => (
              <div key={item.application_id} className="rounded-lg bg-slate-50 px-3 py-2">
                {item.full_name} - {item.status}
              </div>
            ))}
            {applicants.length === 0 && <p>No applicants loaded.</p>}
          </div>

          <div className="space-y-3">
            <p className="inline-flex items-center gap-2 font-medium text-slate-700"><Trophy size={15} /> Ranked Candidates</p>
            {scores.map((row) => (
              <div key={row.candidate_id} className={`rounded-xl border p-3 ${row.rank === 1 ? "border-amber-300 bg-amber-50" : "border-slate-200 bg-white"}`}>
                <div className="mb-2 flex items-center justify-between">
                  <p className="font-semibold text-slate-800">#{row.rank} {row.full_name}</p>
                  <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">Final {row.final_score}</span>
                </div>
                <div className="space-y-2">
                  <ProgressScore label="Normalized Score" value={row.normalized_score} max={20} color="blue" />
                  <ProgressScore label="Match Percentage" value={row.match_percentage} max={100} color="green" />
                  <ProgressScore label="Final Score" value={row.final_score} max={100} color="amber" />
                </div>
              </div>
            ))}
            {scores.length === 0 && <p className="text-sm text-slate-500">No ranking data loaded.</p>}
          </div>
        </div>
      </section>

      {message && <p className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-700">{message}</p>}
    </div>
  );
}
