import { donationsStore, ngosStore, volunteersStore } from "../store/index.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * @desc Get system-wide donation & environmental analytics
 * @route GET /api/v1/analytics/overview
 */
export const getAnalyticsOverview = asyncHandler(async (req, res) => {
  const total = donationsStore.length;
  const delivered = donationsStore.filter((d) => d.status === "delivered");
  const mealsSaved = delivered.reduce((sum, d) => sum + d.quantityServings, 0);
  const co2SavedKg = Number((mealsSaved * 0.4).toFixed(1));

  const byStatus = {};
  donationsStore.forEach((d) => {
    if (!byStatus[d.status]) {
      byStatus[d.status] = { count: 0, servings: 0 };
    }
    byStatus[d.status].count += 1;
    byStatus[d.status].servings += d.quantityServings;
  });

  const analysis = {
    totalDonations: total,
    mealsSaved,
    co2SavedKg,
    activeNgos: ngosStore.length,
    activeVolunteers: volunteersStore.length,
    byStatus,
  };

  return res
    .status(200)
    .json(new ApiResponse(200, analysis, "Analytics data aggregated successfully"));
});

/**
 * @desc Get volunteer rescue leaderboard
 * @route GET /api/v1/analytics/leaderboard
 */
export const getLeaderboard = asyncHandler(async (req, res) => {
  const leaderboard = volunteersStore
    .map((v) => ({
      _id: v.id,
      name: v.name,
      deliveries: v.deliveries,
      servings: v.deliveries * 40 + Math.round(v.score / 10),
    }))
    .sort((a, b) => b.deliveries - a.deliveries);

  return res
    .status(200)
    .json(new ApiResponse(200, leaderboard, "Leaderboard retrieved successfully"));
});
