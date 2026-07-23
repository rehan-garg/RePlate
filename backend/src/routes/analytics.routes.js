import { Router } from "express";
import { getAnalyticsOverview, getLeaderboard } from "../controllers/analytics.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

router.route("/overview").get(getAnalyticsOverview);
router.route("/leaderboard").get(getLeaderboard);

export default router;
export { router as analyticsRouter };
