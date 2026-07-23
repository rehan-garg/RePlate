import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { usersStore } from "../store/index.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const JWT_SECRET = process.env.JWT_SECRET || "replate_super_secret_jwt_token_key";

/**
 * @description Authentication middleware to secure private API endpoints.
 * Validates JWT from the Authorization header and populates req.user.
 */
const verifyJWT = asyncHandler(async (req, _, next) => {
  try {
    const authHeader = req.header("Authorization") || req.header("authorization");
    const token = (authHeader && authHeader.split(" ")[1]) || req.cookies?.accessToken;

    if (!token) {
      throw new ApiError(401, "Unauthorized access: Access token is missing");
    }

    let decodedToken;
    try {
      decodedToken = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      throw new ApiError(
        401,
        err.name === "TokenExpiredError" ? "Access token expired" : "Invalid access token",
      );
    }

    const userId = decodedToken._id || decodedToken.id || decodedToken.userId;

    let user = null;
    // 1. Try finding in MongoDB
    try {
      if (userId) {
        user = await User.findById(userId).select("-password -refreshToken");
      }
      if (!user && decodedToken.email) {
        user = await User.findOne({ email: decodedToken.email.toLowerCase() }).select(
          "-password -refreshToken",
        );
      }
    } catch (e) {
      // Mongo query error or offline fallback
    }

    // 2. Fallback to in-memory store if DB query produced nothing
    if (!user) {
      const storeUser = usersStore.find(
        (u) => u.id === userId || u.email?.toLowerCase() === decodedToken.email?.toLowerCase(),
      );
      if (storeUser) {
        const { passwordHash, password, ...clean } = storeUser;
        user = { ...clean, _id: storeUser.id, id: storeUser.id };
      }
    }

    if (!user) {
      throw new ApiError(401, "Invalid access token: User not found");
    }

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(401, error?.message || "Invalid access token");
  }
});

export { verifyJWT };
export default verifyJWT;
