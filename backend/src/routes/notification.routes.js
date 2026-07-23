import { Router } from "express";
import {
  getMyNotifications,
  markNotificationRead,
} from "../controllers/notification.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

router.route("/").get(getMyNotifications);
router.route("/:id/read").patch(markNotificationRead);

export default router;
export { router as notificationRouter };
