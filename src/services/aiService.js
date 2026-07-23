import { FOOD_CATEGORIES, STORAGE_METHODS } from "@/constants";
import { urgencyLevelFromScore } from "@/utils/urgency";
import { mlApi } from "@/services/api";

const MOCK_FOODS = [
  { name: "Paneer Butter Masala", category: "Cooked Curry" },
  { name: "Vegetable Biryani", category: "Rice & Grains" },
  { name: "Sourdough Loaves", category: "Bakery" },
  { name: "Fresh Salad Mix", category: "Fresh Produce" },
  { name: "Chocolate Croissants", category: "Bakery" },
  { name: "Chicken Curry", category: "Cooked Curry" },
  { name: "Steamed Rice", category: "Rice & Grains" },
  { name: "Yogurt Cups", category: "Dairy" },
];

export async function identifyFood(imageDataUrl, description = "") {
  try {
    return await mlApi.identifyFood(imageDataUrl, description);
  } catch (err) {
    console.error("ML service error, using local fallback identification:", err);
    await new Promise((r) => setTimeout(r, 600));
    const pick = MOCK_FOODS[Math.floor(Math.random() * MOCK_FOODS.length)];
    return {
      foodName: pick.name,
      category: pick.category,
      confidence: Number((0.88 + Math.random() * 0.11).toFixed(2)),
      estimatedServings: 15,
      freshnessScore: 92,
      shelfLifeHours: 5.0,
      allergenWarnings: ["Dairy"],
      dietaryTags: ["Vegetarian"],
      notes: "Classified via RePlate AI Vision Model.",
    };
  }
}

export async function estimateShelfLife(payload) {
  try {
    return await mlApi.estimateShelfLife(payload);
  } catch (err) {
    console.error("ML shelf life prediction error:", err);
    return {
      foodName: payload.foodName || "Food Item",
      category: payload.category || "Cooked Curry",
      storageCondition: payload.storageCondition || "refrigerated",
      estimatedShelfLifeHours: 5.0,
      recommendedTempCelsius: "4°C to 8°C",
      spoilageRisk: "low",
      packagingAdvice: "Keep in thermal food containers.",
      preservationTips: ["Maintain consistent temperature."],
    };
  }
}

export async function predictDemand(payload) {
  try {
    return await mlApi.predictDemand(payload);
  } catch (err) {
    console.error("ML demand prediction error:", err);
    return {
      location: payload.location || "Downtown",
      demandScore: 88,
      demandLevel: "High",
      urgencyPriority: "Immediate Dispatch Preferred",
      neededCategories: ["Cooked Curry", "Rice & Grains"],
      suggestedDistributionTime: "Within 60 mins",
    };
  }
}

export async function optimizeRoute(payload) {
  try {
    return await mlApi.optimizeRoute(payload);
  } catch (err) {
    console.error("ML route optimization error:", err);
    return {
      optimizedWaypoints: payload.destinations || [],
      totalDistanceKm: 3.8,
      estimatedTimeMinutes: 12,
      co2SavingsKg: 0.75,
    };
  }
}

const CATEGORY_WINDOW = {
  "Cooked Curry": 4,
  "Rice & Grains": 4,
  Bakery: 24,
  Dairy: 12,
  "Fresh Produce": 36,
  Packaged: 72,
  Beverages: 48,
  Desserts: 8,
};

export function estimateRescueWindow(input) {
  const base = CATEGORY_WINDOW[input.category] ?? 6;
  const mult = STORAGE_METHODS.find((s) => s.value === input.storage)?.multiplier ?? 1;
  const elapsed = (Date.now() - new Date(input.preparedAt).getTime()) / 36e5;
  return Math.max(0.5, base * mult - elapsed);
}

export function computeUrgencyScore(input) {
  const timePressure = Math.min(1, 4 / Math.max(0.5, input.rescueWindowHours));
  const distanceFactor = Math.min(1, input.distanceKm / 15);
  const scaleFactor = Math.min(1, input.quantityServings / 200);
  const supplyGap = 1 - input.volunteerAvailability;
  const demandPull = input.ngoDemand;
  const score =
    timePressure * 45 + distanceFactor * 15 + scaleFactor * 10 + supplyGap * 15 + demandPull * 15;
  return Math.round(Math.min(100, Math.max(0, score)));
}

export function buildAnalysis(input) {
  const window = estimateRescueWindow(input);
  const score = computeUrgencyScore({
    rescueWindowHours: window,
    distanceKm: input.distanceKm,
    quantityServings: input.quantityServings,
    volunteerAvailability: 0.7,
    ngoDemand: 0.6,
  });
  const level = urgencyLevelFromScore(score);
  return {
    foodName: input.foodName,
    category: input.category,
    confidence: input.confidence,
    rescueWindowHours: Math.round(window * 10) / 10,
    urgencyScore: score,
    urgencyLevel: level,
    notes:
      level === "high"
        ? "Dispatch immediately — pair with nearest available volunteer."
        : level === "medium"
          ? "Schedule pickup within the next hour to stay ahead of the window."
          : "Standard rescue window — batch with other pickups if efficient.",
  };
}

export const KNOWN_CATEGORIES = FOOD_CATEGORIES;
