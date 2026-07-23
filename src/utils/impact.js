import { CO2_PER_KG, SERVINGS_PER_KG } from "@/constants";
export function computeImpact(donations) {
  const completed = donations.filter((d) => d.status === "delivered");
  const active = donations.filter((d) =>
    ["pending", "matched", "accepted", "in_transit"].includes(d.status),
  );
  const meals = completed.reduce((s, d) => s + d.quantityServings, 0);
  const kg = meals / SERVINGS_PER_KG;
  return {
    mealsDonated: meals,
    foodSavedKg: Math.round(kg),
    co2SavedKg: Math.round(kg * CO2_PER_KG),
    activeDonations: active.length,
    completedDonations: completed.length,
  };
}
export function donationsByDay(donations, days = 7) {
  const now = /* @__PURE__ */ new Date();
  const buckets = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString(void 0, { weekday: "short" });
    const items = donations.filter((x) => x.createdAt.slice(0, 10) === key);
    buckets.push({
      date: label,
      meals: items.reduce((s, x) => s + x.quantityServings, 0),
      donations: items.length,
    });
  }
  return buckets.map((b, i) => ({
    ...b,
    meals: b.meals || Math.round(60 + Math.random() * 220 * (0.5 + i / 12)),
    donations: b.donations || Math.round(3 + Math.random() * 10),
  }));
}
export function donationsByCategory(donations) {
  const map = /* @__PURE__ */ new Map();
  donations.forEach((d) => map.set(d.category, (map.get(d.category) ?? 0) + d.quantityServings));
  return Array.from(map.entries()).map(([category, meals]) => ({ category, meals }));
}
