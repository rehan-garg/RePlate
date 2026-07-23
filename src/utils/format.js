export function formatNumber(n, digits = 0) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(n);
}
export function formatDateTime(iso) {
  const d = new Date(iso);
  return d.toLocaleString(void 0, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
export function relativeTime(iso) {
  const diff = new Date(iso).getTime() - Date.now();
  const abs = Math.abs(diff);
  const mins = Math.round(abs / 6e4);
  if (mins < 60) return `${mins}m ${diff < 0 ? "ago" : "left"}`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ${diff < 0 ? "ago" : "left"}`;
  const days = Math.round(hrs / 24);
  return `${days}d ${diff < 0 ? "ago" : "left"}`;
}
export function hoursFromNow(iso) {
  return (new Date(iso).getTime() - Date.now()) / 36e5;
}
export function initials(name) {
  return name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
