import { Router } from "express";
import {
  getAllDonations,
  getDonationById,
  createDonation,
  updateDonationStatus,
  assignDonationPartners,
} from "../controllers/donation.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Protect all donation operations with authentication
router.use(verifyJWT);

router.route("/").get(getAllDonations).post(createDonation);

router.route("/:id").get(getDonationById);

router.route("/:id/status").patch(updateDonationStatus);

router.route("/:id/assign").post(assignDonationPartners);

export default router;
export { router as donationRouter };
