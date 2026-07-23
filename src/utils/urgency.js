export function urgencyLevelFromScore(score) {
  if (score >= 70) return "high";
  if (score >= 40) return "medium";
  return "low";
}
export function urgencyColorClass(level) {
  switch (level) {
    case "high":
      return "bg-danger/10 text-danger border-danger/30";
    case "medium":
      return "bg-warning/15 text-warning border-warning/30";
    case "low":
      return "bg-success/10 text-success border-success/30";
  }
}
export function urgencyLabel(level) {
  return level === "high" ? "Urgent" : level === "medium" ? "Soon" : "Steady";
}
export function haversineKm(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}
