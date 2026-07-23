import { donationsApi, getToken } from "./api";
import { SEED_DONATIONS } from "./mockData";

const KEY = "replate:donations:v1";

let cache = [];

function read() {
  if (typeof window === "undefined") return SEED_DONATIONS;
  const raw = window.localStorage.getItem(KEY);
  if (!raw) {
    window.localStorage.setItem(KEY, JSON.stringify(SEED_DONATIONS));
    return SEED_DONATIONS;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return SEED_DONATIONS;
  }
}

function write(list) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(list));
  cache = list;
  window.dispatchEvent(new CustomEvent("replate:donations-changed"));
}

// Initialize cache with local storage value
cache = read();

// Asynchronously load from API and sync
export async function syncFromApi() {
  const token = getToken();
  if (!token) {
    // Rely on local store if user is not authenticated with Express JWT
    return;
  }

  try {
    const list = await donationsApi.list();
    if (list && Array.isArray(list)) {
      write(list);
    }
  } catch (err) {
    if (err?.status === 401) {
      // Unauthenticated or token expired, keep local store
      return;
    }
    console.warn(
      "Could not sync donations from Express backend, using local store:",
      err?.message || err,
    );
  }
}

// Automatically sync on startup
if (typeof window !== "undefined") {
  setTimeout(syncFromApi, 100);
}

export const donationStore = {
  list() {
    return cache.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  get(id) {
    return cache.find((d) => d.id === id);
  },
  async add(d) {
    try {
      await donationsApi.create(d);
      await syncFromApi();
    } catch (err) {
      console.error("API add failed, fallback to local write", err);
      write([d, ...cache]);
    }
  },
  async update(id, patch) {
    try {
      if (patch.status) {
        await donationsApi.advance(id, patch.status);
      }
      if (patch.assignedNgoId || patch.assignedVolunteerId) {
        await donationsApi.assign(id, {
          ngoId: patch.assignedNgoId,
          volunteerId: patch.assignedVolunteerId,
        });
      }
      await syncFromApi();
    } catch (err) {
      console.error("API update failed, fallback to local write", err);
      const list = cache.map((d) => (d.id === id ? { ...d, ...patch } : d));
      write(list);
    }
  },
  async advance(id, status, label, by, extraData = {}) {
    try {
      await donationsApi.advance(id, status, { volunteerName: by, ...extraData });
      await syncFromApi();
    } catch (err) {
      console.error("API advance failed, fallback to local write", err);
      const list = cache.map((d) =>
        d.id === id
          ? {
              ...d,
              status,
              ...extraData,
              timeline: [...(d.timeline || []), { at: new Date().toISOString(), label, by }],
            }
          : d,
      );
      write(list);
    }
  },
  subscribe(cb) {
    if (typeof window === "undefined") return () => {};
    const handler = () => cb();
    window.addEventListener("replate:donations-changed", handler);
    window.addEventListener("storage", handler);

    // Sync on subscription
    syncFromApi();

    return () => {
      window.removeEventListener("replate:donations-changed", handler);
      window.removeEventListener("storage", handler);
    };
  },
};
