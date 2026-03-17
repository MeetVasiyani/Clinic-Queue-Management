import { createContext, useContext, useMemo, useState } from "react";
import api, { setAuthToken } from "../services/api.js";

const STORAGE_KEY = "cms_auth";

const AuthContext = createContext(null);

function getStoredAuth() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(() => {
    const saved = getStoredAuth();
    if (saved?.token) {
      setAuthToken(saved.token);
      return saved;
    }

    setAuthToken("");
    return { token: "", user: null };
  });

  const login = async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    const { token, user } = response.data;

    const newAuth = { token, user };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newAuth));
    setAuthToken(token);
    setAuthState(newAuth);

    return user;
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setAuthToken("");
    setAuthState({ token: "", user: null });
  };

  const value = useMemo(
    () => ({
      user: authState.user,
      token: authState.token,
      isAuthenticated: Boolean(authState.token),
      login,
      logout,
    }),
    [authState]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}