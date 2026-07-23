import { Router } from "express";
import { getAllNgos } from "../controllers/ngo.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/").get(verifyJWT, getAllNgos);

export default router;
export { router as ngoRouter };
