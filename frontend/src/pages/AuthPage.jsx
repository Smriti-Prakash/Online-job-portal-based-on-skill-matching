import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserRound, Building2, Lock, Mail } from "lucide-react";
import { api } from "../api/client";
import { useAuth } from "../state/AuthContext";

export default function AuthPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    email: "",
    password: "",
    role: "candidate",
    full_name: "",
    experience_years: 0,
    education: "",
    company_id: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "signup") {
        await api.signup(form);
      }

      const session = await api.login({ email: form.email, password: form.password });
      login(session);

      if (session.user.role === "candidate") {
        navigate("/candidate");
      } else {
        navigate("/recruiter");
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center p-4 md:p-8">
      <div className="card fade-in grid w-full overflow-hidden md:grid-cols-2">
        <section className="bg-gradient-to-br from-blue-700 to-indigo-700 p-8 text-white">
          <h1 className="text-3xl font-bold">Online Job Portal</h1>
          <p className="mt-3 text-blue-100">A modern hiring platform with skill-based candidate ranking.</p>
          <ul className="mt-6 space-y-3 text-sm text-blue-100">
            <li>Skill-based matching and ranking</li>
            <li>Candidate and recruiter dashboards</li>
            <li>Fast apply and applicants analytics</li>
          </ul>
        </section>

        <section className="p-6 md:p-8">
          <div className="mb-5 flex rounded-xl bg-slate-100 p-1">
            <button
              onClick={() => setMode("login")}
              className={`w-1/2 rounded-lg px-4 py-2 text-sm font-medium ${mode === "login" ? "bg-white shadow" : "text-slate-600"}`}
            >
              Login
            </button>
            <button
              onClick={() => setMode("signup")}
              className={`w-1/2 rounded-lg px-4 py-2 text-sm font-medium ${mode === "signup" ? "bg-white shadow" : "text-slate-600"}`}
            >
              Signup
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block">
              <span className="mb-1 flex items-center gap-2 text-sm text-slate-600"><Mail size={14} /> Email</span>
              <input className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500" value={form.email} onChange={(e) => handleChange("email", e.target.value)} required />
            </label>

            <label className="block">
              <span className="mb-1 flex items-center gap-2 text-sm text-slate-600"><Lock size={14} /> Password</span>
              <input type="password" className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500" value={form.password} onChange={(e) => handleChange("password", e.target.value)} required />
            </label>

            {mode === "signup" && (
              <>
                <label className="block">
                  <span className="mb-1 text-sm text-slate-600">Role</span>
                  <select className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500" value={form.role} onChange={(e) => handleChange("role", e.target.value)}>
                    <option value="candidate">Candidate</option>
                    <option value="recruiter">Recruiter</option>
                  </select>
                </label>

                {form.role === "candidate" ? (
                  <>
                    <label className="block">
                      <span className="mb-1 flex items-center gap-2 text-sm text-slate-600"><UserRound size={14} /> Full Name</span>
                      <input className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500" value={form.full_name} onChange={(e) => handleChange("full_name", e.target.value)} />
                    </label>
                    <label className="block">
                      <span className="mb-1 text-sm text-slate-600">Experience Years</span>
                      <input type="number" min="0" className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500" value={form.experience_years} onChange={(e) => handleChange("experience_years", e.target.value)} />
                    </label>
                    <label className="block">
                      <span className="mb-1 text-sm text-slate-600">Education</span>
                      <input className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500" value={form.education} onChange={(e) => handleChange("education", e.target.value)} />
                    </label>
                  </>
                ) : (
                  <label className="block">
                    <span className="mb-1 flex items-center gap-2 text-sm text-slate-600"><Building2 size={14} /> Company ID</span>
                    <input className="w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-blue-500" value={form.company_id} onChange={(e) => handleChange("company_id", e.target.value)} />
                  </label>
                )}
              </>
            )}

            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            <button className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700" disabled={loading}>
              {loading ? "Please wait..." : mode === "login" ? "Login" : "Create Account"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
