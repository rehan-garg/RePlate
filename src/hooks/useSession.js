import { useEffect, useState, useCallback } from "react";
import { authApi, getToken, setToken, getRefreshToken, setRefreshToken } from "@/services/api";

const LOCAL_USER_KEY = "replate:user:v1";

/**
 * Custom React hook to verify if a user has a valid active session upon app load,
 * maintaining seamless login state across browser refreshes and device restarts.
 */
export function useSession() {
  const [user, setUser] = useState(null);
  const [isValidating, setIsValidating] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState(null);

  const verifySession = useCallback(async () => {
    setIsValidating(true);
    setError(null);

    const token = getToken();
    const refreshToken = getRefreshToken();

    // 1. Try backend verification with access token
    if (token) {
      try {
        const me = await authApi.me();
        if (me) {
          setUser(me);
          setIsAuthenticated(true);
          try {
            window.localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(me));
          } catch {}
          setIsValidating(false);
          return { valid: true, user: me };
        }
      } catch (err) {
        console.warn("Access token verification failed, attempting token refresh...", err);
      }
    }

    // 2. Try token refresh if refresh token exists
    if (refreshToken) {
      try {
        const res = await authApi.refreshToken(refreshToken);
        if (res?.accessToken) {
          setToken(res.accessToken);
          if (res.refreshToken) setRefreshToken(res.refreshToken);
          const me = await authApi.me();
          if (me) {
            setUser(me);
            setIsAuthenticated(true);
            try {
              window.localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(me));
            } catch {}
            setIsValidating(false);
            return { valid: true, user: me };
          }
        }
      } catch (refErr) {
        console.warn("Refresh token expired or invalid:", refErr);
        setRefreshToken(null);
      }
    }

    // 3. Local storage fallback for browser refresh & offline resilience
    try {
      const storedUserRaw = window.localStorage.getItem(LOCAL_USER_KEY);
      if (storedUserRaw) {
        const storedUser = JSON.parse(storedUserRaw);
        setUser(storedUser);
        setIsAuthenticated(true);
        setIsValidating(false);
        return { valid: true, user: storedUser };
      }
    } catch (e) {
      setError(e.message);
    }

    // Unauthenticated state
    setUser(null);
    setIsAuthenticated(false);
    setIsValidating(false);
    return { valid: false, user: null };
  }, []);

  useEffect(() => {
    verifySession();
  }, [verifySession]);

  return {
    user,
    isAuthenticated,
    isValidating,
    error,
    verifySession,
    setUser,
  };
}

export const useSessionCheck = useSession;
