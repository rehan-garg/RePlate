import { notificationsApi, getToken } from "./api";

const KEY = "replate:notifications:v1";

const SEED_NOTIFICATIONS = [
  {
    id: "n_1",
    userId: "u_restaurant",
    title: "🍱 Donation Created",
    message: "Your donation for 120 servings of Paneer Butter Masala is now live.",
    type: "new_donation",
    read: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: "n_2",
    userId: "u_ngo",
    title: "New Surplus Available",
    message: "Taj Palace Kitchen listed 120 servings of Paneer Butter Masala nearby.",
    type: "new_donation",
    read: false,
    createdAt: new Date().toISOString(),
  },
];

function read() {
  if (typeof window === "undefined") return SEED_NOTIFICATIONS;
  const raw = window.localStorage.getItem(KEY);
  if (!raw) {
    window.localStorage.setItem(KEY, JSON.stringify(SEED_NOTIFICATIONS));
    return SEED_NOTIFICATIONS;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return SEED_NOTIFICATIONS;
  }
}

function write(list) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new CustomEvent("replate:notifications-changed"));
}

export const notificationStore = {
  getForUser(userId) {
    const all = read();
    return all.filter((n) => !userId || n.userId === userId || n.userId === "all");
  },

  add(n) {
    const all = read();
    const item = {
      id: `n_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      read: false,
      createdAt: new Date().toISOString(),
      ...n,
    };
    write([item, ...all]);
    return item;
  },

  markRead(id) {
    const all = read();
    const updated = all.map((n) => (n.id === id ? { ...n, read: true } : n));
    write(updated);
    if (getToken()) {
      notificationsApi.markRead(id).catch(() => {});
    }
  },

  markAllRead(userId) {
    const all = read();
    const updated = all.map((n) =>
      !userId || n.userId === userId || n.userId === "all" ? { ...n, read: true } : n,
    );
    write(updated);
  },

  subscribe(cb) {
    if (typeof window === "undefined") return () => {};
    const handler = () => cb();
    window.addEventListener("replate:notifications-changed", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("replate:notifications-changed", handler);
      window.removeEventListener("storage", handler);
    };
  },
};
