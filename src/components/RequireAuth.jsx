import { useEffect, useRef } from "react";
import { useAuth } from "@/lib/AuthContext";

export default function RequireAuth({ children }) {
  const { isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const redirecting = useRef(false);

  useEffect(() => {
    if (!isLoadingAuth && !isAuthenticated && !redirecting.current) {
      redirecting.current = true;
      navigateToLogin();
    }
  }, [isLoadingAuth, isAuthenticated, navigateToLogin]);

  if (isLoadingAuth || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-primary" />
      </div>
    );
  }

  return children;
}