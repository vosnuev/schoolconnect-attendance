import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authApi } from "@/api/client";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  useEffect(() => {
    authApi
      .me()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setIsLoadingAuth(false));
  }, []);

  const login = async (email, password) => setUser(await authApi.login(email, password));

  const logout = async () => {
    await authApi.logout();
    setUser(null);
    navigate("/");
  };

  const navigateToLogin = useCallback(() => {
    const { pathname, search } = window.location;
    navigate(`/login?next=${encodeURIComponent(pathname + search)}`, { replace: true });
  }, [navigate]);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: Boolean(user), isLoadingAuth, login, logout, navigateToLogin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
