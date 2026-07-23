import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { authApi, setToken, getToken, getRefreshToken, setRefreshToken } from "@/services/api";

const KEY = "replate:user:v1";
const ACCOUNTS_KEY = "replate:registered_accounts:v1";

const SEED_ACCOUNTS = [
  {
    id: "u_admin",
    name: "Rehan Admin",
    email: "rehangrg2007@gmail.com",
    password: "Rehan@7002",
    role: "admin",
    organization: "RePlate HQ",
  },
  {
    id: "u_restaurant",
    name: "Taj Palace Kitchen",
    email: "restaurant@replate.org",
    password: "password123",
    role: "restaurant",
    organization: "Taj Palace Kitchen",
  },
  {
    id: "u_ngo",
    name: "Feed the Hungry NGO",
    email: "ngo@replate.org",
    password: "password123",
    role: "ngo",
    organization: "Feed the Hungry Foundation",
  },
  {
    id: "u_volunteer",
    name: "Rahul Kumar",
    email: "volunteer@replate.org",
    password: "password123",
    role: "volunteer",
  },
];

function getStoredAccounts() {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    let accounts = raw ? JSON.parse(raw) : SEED_ACCOUNTS;
    // Ensure admin user is always present in local accounts
    const adminIdx = accounts.findIndex((a) => a.email.toLowerCase() === "rehangrg2007@gmail.com");
    if (adminIdx >= 0) {
      accounts[adminIdx] = {
        ...accounts[adminIdx],
        role: "admin",
        password: "Rehan@7002",
      };
    } else {
      accounts.unshift(SEED_ACCOUNTS[0]);
    }
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    return accounts;
  } catch {
    return SEED_ACCOUNTS;
  }
}

function saveAccount(acc) {
  try {
    const accounts = getStoredAccounts();
    const idx = accounts.findIndex((a) => a.email.toLowerCase() === acc.email.toLowerCase());
    if (idx >= 0) {
      accounts[idx] = { ...accounts[idx], ...acc };
    } else {
      accounts.push(acc);
    }
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch (err) {
    console.error("Failed to save local account:", err);
  }
}

export const AuthContext = createContext(void 0);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [hydrated, setHydrated] = useState(false);

  const persist = useCallback((next) => {
    setUser(next);
    if (next) window.localStorage.setItem(KEY, JSON.stringify(next));
    else window.localStorage.removeItem(KEY);
  }, []);

  useEffect(() => {
    async function loadMe() {
      const token = getToken();
      const refreshToken = getRefreshToken();

      if (token) {
        try {
          const me = await authApi.me();
          if (me) {
            persist(me);
            setHydrated(true);
            return;
          }
        } catch (err) {
          console.warn(
            "Could not load user from Express backend token, attempting refresh...",
            err,
          );
        }
      }

      if (refreshToken) {
        try {
          const res = await authApi.refreshToken(refreshToken);
          if (res?.accessToken) {
            setToken(res.accessToken);
            if (res.refreshToken) setRefreshToken(res.refreshToken);
            const me = await authApi.me();
            if (me) {
              persist(me);
              setHydrated(true);
              return;
            }
          }
        } catch (refErr) {
          console.warn("Refresh token expired or invalid:", refErr);
        }
      }

      // Local storage fallback
      try {
        const raw = window.localStorage.getItem(KEY);
        if (raw) setUser(JSON.parse(raw));
      } catch {}
      setHydrated(true);
    }
    loadMe();
  }, [persist]);

  const login = useCallback(
    async (emailInput, passwordInput, roleInput) => {
      const cleanEmail = (emailInput || "").trim().toLowerCase();
      const cleanPassword = passwordInput || "";

      if (!cleanEmail) {
        throw new Error("Please enter your email address.");
      }

      try {
        // 1. Attempt login with Express API
        const res = await authApi.login(cleanEmail, cleanPassword);
        if (res.accessToken || res.token) {
          setToken(res.accessToken || res.token);
        }
        if (res.refreshToken) {
          setRefreshToken(res.refreshToken);
        }
        persist(res.user);
        // Also sync local storage accounts cache
        saveAccount({
          id: res.user.id,
          name: res.user.name,
          email: cleanEmail,
          password: cleanPassword,
          role: res.user.role,
          organization: res.user.organization,
        });
        return res.user;
      } catch (err) {
        // If the backend actively rejected with 401 / 400 or invalid credentials message, throw error immediately!
        if (
          err.status === 401 ||
          err.status === 400 ||
          (err.message && err.message.toLowerCase().includes("invalid"))
        ) {
          throw new Error(err.message || "Invalid email or password.");
        }

        console.warn("Backend API unreachable, checking local credentials store:", err);

        // 2. Local fallback check with strict credential matching
        const accounts = getStoredAccounts();
        const found = accounts.find((a) => a.email.toLowerCase() === cleanEmail);

        if (!found) {
          throw new Error("No account found with this email. Please sign up first.");
        }

        if (found.password !== cleanPassword) {
          throw new Error("Invalid email or password.");
        }

        const userObj = {
          id: found.id,
          name: found.name,
          email: found.email,
          role: found.role || roleInput || "restaurant",
          organization: found.organization,
          createdAt: found.createdAt || new Date().toISOString(),
        };

        persist(userObj);
        return userObj;
      }
    },
    [persist],
  );

  const register = useCallback(
    async (data) => {
      const cleanEmail = (data.email || "").trim().toLowerCase();
      const cleanPassword = data.password || "";

      if (!cleanEmail || !cleanPassword) {
        throw new Error("Email and password are required.");
      }

      try {
        // 1. Register with Express API
        const res = await authApi.register({
          name: data.name,
          email: cleanEmail,
          role: data.role,
          organization: data.organization,
          password: cleanPassword,
        });

        setToken(res.token);
        persist(res.user);

        // Save account credentials locally as well
        saveAccount({
          id: res.user.id,
          name: data.name,
          email: cleanEmail,
          password: cleanPassword,
          role: data.role,
          organization: data.organization,
        });

        return res.user;
      } catch (err) {
        // If server responded with duplicate user (409) or validation error (400), throw
        if (err.status === 409 || err.status === 400) {
          throw new Error(err.message || "An account with that email already exists.");
        }

        console.warn(
          "Backend API registration unavailable, executing local store registration:",
          err,
        );

        // 2. Local fallback registration
        const accounts = getStoredAccounts();
        const existing = accounts.find((a) => a.email.toLowerCase() === cleanEmail);
        if (existing) {
          throw new Error("An account with that email already exists.");
        }

        const userId = `u_${Date.now()}`;
        const newAccount = {
          id: userId,
          name: data.name,
          email: cleanEmail,
          password: cleanPassword,
          role: data.role,
          organization: data.organization,
          createdAt: new Date().toISOString(),
        };

        saveAccount(newAccount);

        const userObj = {
          id: userId,
          name: data.name,
          email: cleanEmail,
          role: data.role,
          organization: data.organization,
          createdAt: newAccount.createdAt,
        };

        persist(userObj);
        return userObj;
      }
    },
    [persist],
  );

  const logout = useCallback(() => {
    try {
      authApi.logout().catch(() => {});
    } catch {}
    setToken(null);
    setRefreshToken(null);
    persist(null);
  }, [persist]);

  const switchRole = useCallback(
    (role) => {
      if (user) persist({ ...user, role });
    },
    [persist, user],
  );

  const updateProfile = useCallback(
    (patch) => {
      if (user) persist({ ...user, ...patch });
    },
    [persist, user],
  );

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      hydrated,
      login,
      register,
      logout,
      switchRole,
      updateProfile,
    }),
    [user, hydrated, login, register, logout, switchRole, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
