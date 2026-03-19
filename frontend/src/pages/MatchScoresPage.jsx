import { useState } from "react";
import { Crown } from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../state/AuthContext";
import ProgressScore from "../components/ProgressScore";

export default function MatchScoresPage() {
  const { auth } = useAuth();
  const [jobId, setJobId] = useState("");
  const [rows, setRows] = useState([]);

  const load = async () => {
    if (!jobId) return;
    const result = await api.getMatchScores(jobId, auth.token);
    setRows(result);
  };

  return (
    <div className="mx-auto w-full max-w-4xl p-4 md:p-8">
      <div className="card mb-5 p-5">
        <h2 className="text-xl font-semibold">Match Score Ranking</h2>
        <p className="text-sm text-slate-500">Dynamic score from SQL joins and aggregation.</p>
        <div className="mt-3 flex gap-2">
          <input className="w-full rounded-lg border border-slate-200 px-3 py-2" placeholder="Job ID" value={jobId} onChange={(e) => setJobId(e.target.value)} />
          <button onClick={load} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Load Ranking</button>
        </div>
      </div>

      <div className="space-y-3">
        {rows.map((row) => (
          <div key={row.candidate_id} className={`card p-4 ${row.rank === 1 ? "border border-amber-300 bg-amber-50" : ""}`}>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-lg font-semibold">#{row.rank} {row.full_name}</p>
              {row.rank === 1 && <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700"><Crown size={14} /> Top Candidate</span>}
            </div>
            <div className="space-y-2">
              <ProgressScore label="Normalized Score" value={row.normalized_score} max={20} color="blue" />
              <ProgressScore label="Match Percentage" value={row.match_percentage} max={100} color="green" />
              <ProgressScore label="Final Score" value={row.final_score} max={100} color="amber" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
