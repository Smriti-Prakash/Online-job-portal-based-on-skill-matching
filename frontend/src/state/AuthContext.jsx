import { createContext, useContext, useMemo, useState } from "react";

const AuthContext = createContext(null);

const persisted = localStorage.getItem("job_portal_auth");
const initialState = persisted ? JSON.parse(persisted) : { token: "", user: null };

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(initialState);

  const value = useMemo(() => ({
    auth,
    login: (payload) => {
      setAuth(payload);
      localStorage.setItem("job_portal_auth", JSON.stringify(payload));
    },
    logout: () => {
      setAuth({ token: "", user: null });
      localStorage.removeItem("job_portal_auth");
    }
  }), [auth]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
