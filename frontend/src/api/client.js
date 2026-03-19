const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function apiRequest(path, { method = "GET", token, body, headers = {} } = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export const api = {
  signup: (payload) => apiRequest("/auth/signup", { method: "POST", body: payload }),
  login: (payload) => apiRequest("/auth/login", { method: "POST", body: payload }),
  getCandidate: (id, token) => apiRequest(`/candidate/${id}`, { token }),
  saveCandidateSkill: (payload, token) => apiRequest("/candidate/skills", { method: "POST", body: payload, token }),
  listJobs: (query, token) => apiRequest(`/candidate/jobs?${new URLSearchParams(query).toString()}`, { token }),
  applyForJob: (payload, token) => apiRequest("/apply", { method: "POST", body: payload, token }),
  postJob: (payload, token) => apiRequest("/job", { method: "POST", body: payload, token }),
  getApplicants: (jobId, token) => apiRequest(`/job/${jobId}/applicants`, { token }),
  getMatchScores: (jobId, token) => apiRequest(`/job/${jobId}/match-scores`, { token })
};
