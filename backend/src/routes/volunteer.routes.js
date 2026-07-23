import { Router } from "express";
import { getAllVolunteers } from "../controllers/volunteer.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/").get(verifyJWT, getAllVolunteers);

export default router;
export { router as volunteerRouter };
