"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "@/services/api";
import { clearToken, getToken, setToken } from "@/services/session";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      setReady(true);
      return;
    }
    authApi.me()
      .then(setUser)
      .catch(clearToken)
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    const expire = () => {
      clearToken();
      setUser(null);
    };
    window.addEventListener("hireflow:unauthorized", expire);
    return () => window.removeEventListener("hireflow:unauthorized", expire);
  }, []);

  const start = useCallback(({ token, user: account }) => {
    setToken(token);
    setUser(account);
    return account;
  }, []);

  const login = useCallback(async (values) => start(await authApi.login(values)), [start]);
  const signup = useCallback(async (values) => start(await authApi.signup(values)), [start]);
  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, ready, login, signup, logout }), [user, ready, login, signup, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
