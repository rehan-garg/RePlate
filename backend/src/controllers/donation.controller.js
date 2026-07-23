import { Donation, Notification, Volunteer, Ngo } from "../models/index.js";
import {
  donationsStore,
  ngosStore,
  usersStore,
  notificationsStore,
  volunteersStore,
  suggestMatches,
} from "../store/index.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const BASE_LAT = 12.9716;
const BASE_LNG = 77.5946;

function jitter(val) {
  return val + (Math.random() - 0.5) * 0.05;
}

/**
 * @desc Get all donations
 * @route GET /api/v1/donations
 */
export const getAllDonations = asyncHandler(async (req, res) => {
  const { status } = req.query;

  let dbDonations = [];
  try {
    const filter = status ? { status } : {};
    dbDonations = await Donation.find(filter).sort({ createdAt: -1 }).lean();
  } catch (err) {}

  if (dbDonations.length > 0) {
    const formatted = dbDonations.map((d) => ({
      ...d,
      id: d._id.toString(),
    }));
    return res.status(200).json(new ApiResponse(200, formatted, "Donations fetched successfully"));
  }

  // Fallback to in-memory store
  let filtered = donationsStore;
  if (status) {
    filtered = donationsStore.filter((d) => d.status === status);
  }
  filtered = [...filtered].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return res.status(200).json(new ApiResponse(200, filtered, "Donations fetched successfully"));
});

/**
 * @desc Get donation by id
 * @route GET /api/v1/donations/:id
 */
export const getDonationById = asyncHandler(async (req, res) => {
  let donation = null;
  try {
    donation = await Donation.findById(req.params.id).lean();
    if (donation) {
      donation.id = donation._id.toString();
    }
  } catch (err) {}

  if (!donation) {
    donation = donationsStore.find((d) => d.id === req.params.id);
  }

  if (!donation) {
    throw new ApiError(404, "Donation not found");
  }

  return res.status(200).json(new ApiResponse(200, donation, "Donation details retrieved"));
});

/**
 * @desc Create a new food donation
 * @route POST /api/v1/donations
 */
export const createDonation = asyncHandler(async (req, res) => {
  const payload = req.body;
  if (!payload.foodName || !payload.category) {
    throw new ApiError(400, "Food name and category are required");
  }

  const donorId = req.user._id || req.user.id;
  const donorName = req.user.organization || req.user.name || "Your Kitchen";

  const newDonationData = {
    donorId: donorId?.toString(),
    donorName,
    imageUrl: payload.imageUrl,
    foodName: payload.foodName,
    category: payload.category,
    quantityServings: Number(payload.quantityServings || payload.quantity || 50),
    storageMethod: payload.storageMethod || payload.storage || "hot_hold",
    preparedAt: payload.preparedAt || new Date().toISOString(),
    pickupDeadline: payload.pickupDeadline || new Date(Date.now() + 4 * 36e5).toISOString(),
    address: payload.address || "MG Road, Bengaluru",
    lat: Number(payload.lat || jitter(BASE_LAT)),
    lng: Number(payload.lng || jitter(BASE_LNG)),
    status: "pending",
    ai: payload.ai || null,
    timeline: [
      {
        at: new Date().toISOString(),
        label: "Donation created",
        by: req.user.name,
      },
    ],
  };

  let createdDbDonation = null;
  try {
    createdDbDonation = await Donation.create(newDonationData);
  } catch (e) {}

  const finalId = createdDbDonation
    ? createdDbDonation._id.toString()
    : payload.id || `d_${Date.now()}`;

  const newDonation = {
    ...newDonationData,
    id: finalId,
    _id: finalId,
    createdAt: createdDbDonation
      ? createdDbDonation.createdAt.toISOString()
      : new Date().toISOString(),
  };

  // Compute nearest matching NGO partners & available volunteers
  const matches = suggestMatches(newDonation.lat, newDonation.lng);
  newDonation.suggestions = matches;

  donationsStore.unshift(newDonation);

  // Notify registered NGO accounts about nearby listed surplus
  try {
    ngosStore.forEach(async (ngo) => {
      const ngoUser = usersStore.find((u) => u.organization === ngo.name || u.name === ngo.name);
      const targetUserId = ngoUser?.id || "u_ngo";

      await Notification.create({
        userId: targetUserId,
        title: "New Surplus Nearby",
        message: `${newDonation.donorName} listed ${newDonation.quantityServings} servings of ${newDonation.foodName}.`,
        type: "new_donation",
        read: false,
      }).catch(() => {});

      notificationsStore.push({
        id: `n_${Date.now()}_${ngo.id}`,
        userId: targetUserId,
        title: "New Surplus Nearby",
        message: `${newDonation.donorName} listed ${newDonation.quantityServings} servings of ${newDonation.foodName}.`,
        type: "new_donation",
        read: false,
        createdAt: new Date().toISOString(),
      });
    });
  } catch (e) {}

  return res
    .status(201)
    .json(new ApiResponse(201, newDonation, "Donation listing published successfully"));
});

/**
 * @desc Update donation rescue status
 * @route PATCH /api/v1/donations/:id/status
 */
export const updateDonationStatus = asyncHandler(async (req, res) => {
  const { status, volunteerName, estimatedPickupTime } = req.body;
  if (!status) {
    throw new ApiError(400, "Rescue status update value is required");
  }

  let donation = donationsStore.find((d) => d.id === req.params.id);

  const labelMap = {
    accepted: "NGO accepted donation",
    matched: "Volunteer assigned",
    in_transit: "Pickup started",
    delivered: "Delivery confirmed",
    cancelled: "Donation cancelled",
  };

  const byName = req.user?.name || volunteerName || "Volunteer";
  const etaText = estimatedPickupTime ? ` (ETA: ${estimatedPickupTime})` : "";
  const timelineItem = {
    at: new Date().toISOString(),
    label: `${labelMap[status] || status}${etaText}`,
    by: byName,
  };

  // Try updating MongoDB if present
  try {
    const updatePayload = {
      $set: { status },
      $push: { timeline: timelineItem },
    };
    if (req.user) {
      updatePayload.$set.assignedVolunteerId = (req.user._id || req.user.id).toString();
      updatePayload.$set.assignedVolunteerName = byName;
    }
    if (estimatedPickupTime) {
      updatePayload.$set.estimatedPickupTime = estimatedPickupTime;
    }

    const updatedDb = await Donation.findByIdAndUpdate(req.params.id, updatePayload, {
      new: true,
    }).lean();
    if (updatedDb) {
      donation = { ...updatedDb, id: updatedDb._id.toString() };
    }
  } catch (e) {}

  if (donation) {
    donation.status = status;
    if (req.user) {
      donation.assignedVolunteerId = (req.user._id || req.user.id).toString();
      donation.assignedVolunteerName = byName;
    }
    if (estimatedPickupTime) {
      donation.estimatedPickupTime = estimatedPickupTime;
    }
    if (!donation.timeline) donation.timeline = [];
    donation.timeline.push(timelineItem);
  } else {
    throw new ApiError(404, "Donation not found");
  }

  // Notify Donor when volunteer accepts pickup
  if (status === "in_transit" && donation.donorId) {
    const etaMsg = estimatedPickupTime || "15-25 mins";
    await Notification.create({
      userId: donation.donorId,
      title: "🛵 Pickup Accepted",
      message: `${byName} accepted delivery for "${donation.foodName}". Estimated pickup time: ${etaMsg}.`,
      type: "pickup_accepted",
      read: false,
    }).catch(() => {});

    notificationsStore.unshift({
      id: `n_${Date.now()}`,
      userId: donation.donorId,
      title: "🛵 Pickup Accepted",
      message: `${byName} accepted delivery for "${donation.foodName}". Estimated pickup time: ${etaMsg}.`,
      type: "pickup_accepted",
      read: false,
      createdAt: new Date().toISOString(),
    });
  }

  // Gamification logic: reward the assigned volunteer on successful delivery
  if (status === "delivered" && donation.assignedVolunteerId) {
    const vol = volunteersStore.find((v) => v.id === donation.assignedVolunteerId);
    if (vol) {
      vol.deliveries += 1;
      vol.score += Math.round(donation.quantityServings * 10);
    }
    try {
      await Volunteer.findByIdAndUpdate(donation.assignedVolunteerId, {
        $inc: { deliveries: 1, score: Math.round(donation.quantityServings * 10) },
      });
    } catch (e) {}
  }

  return res
    .status(200)
    .json(new ApiResponse(200, donation, "Donation status updated successfully"));
});

/**
 * @desc Assign partners (NGO/Volunteer)
 * @route POST /api/v1/donations/:id/assign
 */
export const assignDonationPartners = asyncHandler(async (req, res) => {
  const { ngoId, volunteerId } = req.body;
  let donation = donationsStore.find((d) => d.id === req.params.id);

  try {
    const updateObj = {};
    if (ngoId) updateObj.assignedNgoId = ngoId;
    if (volunteerId) updateObj.assignedVolunteerId = volunteerId;

    const dbDonation = await Donation.findByIdAndUpdate(
      req.params.id,
      { $set: updateObj },
      { new: true },
    ).lean();
    if (dbDonation) {
      donation = { ...dbDonation, id: dbDonation._id.toString() };
    }
  } catch (e) {}

  if (!donation) {
    throw new ApiError(404, "Donation not found");
  }

  if (ngoId) donation.assignedNgoId = ngoId;
  if (volunteerId) donation.assignedVolunteerId = volunteerId;

  return res
    .status(200)
    .json(new ApiResponse(200, donation, "Assigned partners saved successfully"));
});
