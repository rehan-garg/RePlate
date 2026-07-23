import { Ngo } from "../models/index.js";
import { ngosStore } from "../store/index.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * @desc Get all registered NGOs
 * @route GET /api/v1/ngos
 */
export const getAllNgos = asyncHandler(async (req, res) => {
  let dbNgos = [];
  try {
    dbNgos = await Ngo.find().lean();
  } catch (e) {}

  if (dbNgos.length > 0) {
    const formatted = dbNgos.map((ngo) => ({ ...ngo, id: ngo._id.toString() }));
    return res.status(200).json(new ApiResponse(200, formatted, "NGOs fetched successfully"));
  }

  return res.status(200).json(new ApiResponse(200, ngosStore, "NGOs fetched successfully"));
});
