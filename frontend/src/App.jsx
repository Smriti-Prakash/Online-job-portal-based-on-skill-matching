import { Navigate, Route, Routes } from "react-router-dom";
import AuthPage from "./pages/AuthPage";
import CandidateDashboard from "./pages/CandidateDashboard";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import JobListingPage from "./pages/JobListingPage";
import MatchScoresPage from "./pages/MatchScoresPage";
import { useAuth } from "./state/AuthContext";

function Guard({ children, role }) {
  const { auth } = useAuth();
  if (!auth?.token || !auth?.user) return <Navigate to="/auth" replace />;
  if (role && auth.user.role !== role) return <Navigate to="/auth" replace />;
  return children;
}

export default function App() {
  const { auth } = useAuth();

  return (
    <Routes>
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/candidate" element={<Guard role="candidate"><CandidateDashboard /></Guard>} />
      <Route path="/recruiter" element={<Guard role="recruiter"><RecruiterDashboard /></Guard>} />
      <Route path="/jobs" element={<Guard><JobListingPage /></Guard>} />
      <Route path="/match" element={<Guard><MatchScoresPage /></Guard>} />
      <Route
        path="*"
        element={<Navigate to={auth?.user?.role === "recruiter" ? "/recruiter" : auth?.user?.role === "candidate" ? "/candidate" : "/auth"} replace />}
      />
    </Routes>
  );
}
