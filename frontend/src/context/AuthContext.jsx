import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { fetchCurrentAdmin, loginRequest } from "../services/authService";
import { clearToken, getToken, setToken } from "../utils/tokenStorage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  // "loading" while we check a saved token, then "ready"
  const [status, setStatus] = useState(getToken() ? "loading" : "ready");

  // On page load, check that a saved token is still valid
  useEffect(() => {
    if (!getToken()) return undefined;

    let cancelled = false;
    fetchCurrentAdmin()
      .then((data) => !cancelled && setAdmin(data))
      .catch(() => {
        if (cancelled) return;
        clearToken();
        setAdmin(null);
      })
      .finally(() => !cancelled && setStatus("ready"));

    return () => {
      cancelled = true;
    };
  }, []);

  // The API client announces this when the server rejects the token
  useEffect(() => {
    const onExpired = () => setAdmin(null);
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await loginRequest(email, password);
    setToken(data.token);
    setAdmin(data.admin);
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setAdmin(null);
  }, []);

  const value = useMemo(() => ({ admin, status, login, logout }), [admin, status, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
