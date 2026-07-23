import { Router } from "express";
import {
  identifyFood,
  estimateShelfLife,
  predictDemand,
  optimizeRoute,
} from "../controllers/ml.controller.js";

const router = Router();

router.route("/identify").post(identifyFood);
router.route("/shelf-life").post(estimateShelfLife);
router.route("/demand").post(predictDemand);
router.route("/optimize-route").post(optimizeRoute);

export default router;
export { router as mlRouter };
