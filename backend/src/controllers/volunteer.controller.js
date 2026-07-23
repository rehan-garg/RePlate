import { Volunteer } from "../models/index.js";
import { volunteersStore } from "../store/index.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * @desc Get all volunteers
 * @route GET /api/v1/volunteers
 */
export const getAllVolunteers = asyncHandler(async (req, res) => {
  let dbVols = [];
  try {
    dbVols = await Volunteer.find().lean();
  } catch (e) {}

  if (dbVols.length > 0) {
    const formatted = dbVols.map((v) => ({ ...v, id: v._id.toString() }));
    return res.status(200).json(new ApiResponse(200, formatted, "Volunteers fetched successfully"));
  }

  return res
    .status(200)
    .json(new ApiResponse(200, volunteersStore, "Volunteers fetched successfully"));
});
