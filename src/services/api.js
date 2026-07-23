/**
 * Thin API client for the FastAPI backend.
 *
 * Configure the base URL via VITE_API_URL in .env. All calls are structured
 * so switching from the current localStorage/mock stores to real endpoints
 * requires no changes at call sites — replace the mock resolvers below.
 */

const BASE_URL = import.meta.env.VITE_API_URL || "/api/v1";
const TOKEN_KEY = "replate:token:v1";
const REFRESH_TOKEN_KEY = "replate:refreshtoken:v1";

export function getToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else window.localStorage.removeItem(TOKEN_KEY);
}

export function getRefreshToken() {
  try {
    return window.localStorage.getItem(REFRESH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setRefreshToken(refreshToken) {
  if (refreshToken) window.localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  else window.localStorage.removeItem(REFRESH_TOKEN_KEY);
}

async function request(path, { method = "GET", body, headers = {}, auth = true } = {}) {
  const token = auth ? getToken() : null;
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    credentials: "include",
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const message = data?.message || data?.detail || res.statusText;
    throw new ApiError(message, res.status, data);
  }
  return data && data.success && data.data !== undefined ? data.data : data;
}

export class ApiError extends Error {
  constructor(message, status, payload) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

export const authApi = {
  login: (email, password) =>
    request("/auth/login", { method: "POST", body: { email, password }, auth: false }),
  register: (payload) => request("/auth/register", { method: "POST", body: payload, auth: false }),
  me: () => request("/auth/me"),
  refreshToken: (refreshToken) =>
    request("/auth/refresh-token", { method: "POST", body: { refreshToken }, auth: false }),
  logout: () => request("/auth/logout", { method: "POST" }),
  forgotPassword: (email) =>
    request("/auth/forgot-password", { method: "POST", body: { email }, auth: false }),
  resetPassword: (token, password) =>
    request("/auth/reset-password", { method: "POST", body: { token, password }, auth: false }),
};

export const donationsApi = {
  list: (params = "") => request(`/donations${params ? `?${params}` : ""}`),
  get: (id) => request(`/donations/${id}`),
  create: (payload) => request("/donations", { method: "POST", body: payload }),
  advance: (id, status, extraData = {}) =>
    request(`/donations/${id}/status`, { method: "PATCH", body: { status, ...extraData } }),
  assign: (id, payload) => request(`/donations/${id}/assign`, { method: "POST", body: payload }),
};

export const notificationsApi = {
  list: () => request("/notifications"),
  markRead: (id) => request(`/notifications/${id}/read`, { method: "PATCH" }),
};

export const analyticsApi = {
  overview: () => request("/analytics/overview"),
  leaderboard: () => request("/analytics/leaderboard"),
};

export const mlApi = {
  identifyFood: (imageDataUrl, description = "") =>
    request("/ml/identify", {
      method: "POST",
      body: { image: imageDataUrl, description },
      auth: false,
    }),
  estimateShelfLife: (payload) =>
    request("/ml/shelf-life", { method: "POST", body: payload, auth: false }),
  predictDemand: (payload) => request("/ml/demand", { method: "POST", body: payload, auth: false }),
  optimizeRoute: (payload) =>
    request("/ml/optimize-route", { method: "POST", body: payload, auth: false }),
};
