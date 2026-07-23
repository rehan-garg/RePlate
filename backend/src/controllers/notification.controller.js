import { Notification } from "../models/index.js";
import { notificationsStore } from "../store/index.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * @desc Get user notifications
 * @route GET /api/v1/notifications
 */
export const getMyNotifications = asyncHandler(async (req, res) => {
  const userId = (req.user._id || req.user.id)?.toString();

  let dbNotifs = [];
  try {
    dbNotifs = await Notification.find({ userId }).sort({ createdAt: -1 }).lean();
  } catch (e) {}

  if (dbNotifs.length > 0) {
    const formatted = dbNotifs.map((n) => ({ ...n, id: n._id.toString() }));
    return res
      .status(200)
      .json(new ApiResponse(200, formatted, "Notifications fetched successfully"));
  }

  const userNotifications = notificationsStore.filter(
    (n) => n.userId === userId || n.userId === req.user.id || n.userId === "u_ngo",
  );

  return res
    .status(200)
    .json(new ApiResponse(200, userNotifications, "Notifications fetched successfully"));
});

/**
 * @desc Mark notification as read
 * @route PATCH /api/v1/notifications/:id/read
 */
export const markNotificationRead = asyncHandler(async (req, res) => {
  let notification = null;
  try {
    const updated = await Notification.findByIdAndUpdate(
      req.params.id,
      { $set: { read: true } },
      { new: true },
    ).lean();
    if (updated) {
      notification = { ...updated, id: updated._id.toString() };
    }
  } catch (e) {}

  if (!notification) {
    notification = notificationsStore.find((n) => n.id === req.params.id);
    if (notification) {
      notification.read = true;
    }
  }

  return res.status(200).json(new ApiResponse(200, notification, "Notification marked as read"));
});
