import jwt from "jsonwebtoken";
import { User, Ngo, Volunteer } from "../models/index.js";
import { usersStore, ngosStore, volunteersStore } from "../store/index.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const JWT_SECRET = process.env.JWT_SECRET || "replate_super_secret_jwt_token_key";
const REFRESH_TOKEN_SECRET =
  process.env.REFRESH_TOKEN_SECRET || "replate_super_secret_refresh_token_key";

const BASE_LAT = 12.9716;
const BASE_LNG = 77.5946;

function jitter(val) {
  return val + (Math.random() - 0.5) * 0.05;
}

/**
 * Helper to generate Access and Refresh Tokens for a user,
 * saving the refreshToken in the database.
 */
const generateAccessAndRefreshTokens = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(404, "User not found for token generation");
    }

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, "Something went wrong while generating access and refresh tokens");
  }
};

/**
 * @desc Register user
 * @route POST /api/v1/auth/register
 */
export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, role = "restaurant", organization, password } = req.body;
  if (!name || !email || !password) {
    throw new ApiError(400, "All fields (name, email, password) are required");
  }

  const emailLower = email.toLowerCase().trim();

  // 1. Check if user already exists in MongoDB or usersStore
  let existedUser = await User.findOne({ email: emailLower });
  if (existedUser) {
    throw new ApiError(409, "An account with that email already exists");
  }

  // 2. Create user document in MongoDB (pre-save hook hashes password)
  const newUser = await User.create({
    name,
    email: emailLower,
    role,
    organization: organization || "",
    password,
  });

  // 3. Create role-specific profiles in DB & store
  if (role === "ngo") {
    await Ngo.create({
      name: organization || name,
      address: "Registered Address, Bengaluru",
      lat: jitter(BASE_LAT),
      lng: jitter(BASE_LNG),
      capacity: 200,
      demandScore: 0.5,
      userId: newUser._id,
    }).catch(() => {});

    ngosStore.push({
      id: `ngo_${Date.now()}`,
      name: organization || name,
      address: "Registered Address, Bengaluru",
      lat: jitter(BASE_LAT),
      lng: jitter(BASE_LNG),
      capacity: 200,
      demandScore: 0.5,
    });
  } else if (role === "volunteer") {
    await Volunteer.create({
      name,
      score: 0,
      deliveries: 0,
      lat: jitter(BASE_LAT),
      lng: jitter(BASE_LNG),
      available: true,
      userId: newUser._id,
    }).catch(() => {});

    volunteersStore.push({
      id: `vol_${Date.now()}`,
      name,
      score: 0,
      deliveries: 0,
      lat: jitter(BASE_LAT),
      lng: jitter(BASE_LNG),
      available: true,
    });
  }

  // Also sync to in-memory store for fallback compatibility
  usersStore.push({
    id: newUser._id.toString(),
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    organization: newUser.organization,
    passwordHash: newUser.password,
    createdAt: newUser.createdAt.toISOString(),
  });

  // 4. Generate Access and Refresh Tokens
  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(newUser._id);

  const createdUser = await User.findById(newUser._id).select("-password -refreshToken");

  const responseData = {
    user: {
      id: createdUser._id,
      _id: createdUser._id,
      name: createdUser.name,
      email: createdUser.email,
      role: createdUser.role,
      organization: createdUser.organization,
      createdAt: createdUser.createdAt,
    },
    accessToken,
    refreshToken,
    token: accessToken, // Backward-compatibility
  };

  return res
    .status(201)
    .cookie("accessToken", accessToken, { httpOnly: true, secure: true })
    .cookie("refreshToken", refreshToken, { httpOnly: true, secure: true })
    .json(new ApiResponse(201, responseData, "Account created successfully"));
});

/**
 * @desc Login user
 * @route POST /api/v1/auth/login
 */
export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    throw new ApiError(400, "Email and password are required");
  }

  const emailLower = email.toLowerCase().trim();

  // 1. Query user from MongoDB
  let user = await User.findOne({ email: emailLower });

  // 2. Fallback: If not in DB yet (e.g., initial seed store user), search usersStore and create in DB
  if (!user) {
    const storeUser = usersStore.find((u) => u.email.toLowerCase() === emailLower);
    if (storeUser && storeUser.passwordHash === password) {
      user = await User.create({
        name: storeUser.name,
        email: storeUser.email,
        role: storeUser.role,
        organization: storeUser.organization || "",
        password: storeUser.passwordHash,
      });
    }
  }

  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  // 3. Check password using model instance method
  const isPasswordValid = await user.isPasswordCorrect(password);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password");
  }

  // 4. Generate Access & Refresh Tokens and update DB
  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id);

  const loggedInUser = await User.findById(user._id).select("-password -refreshToken");

  const responseData = {
    user: {
      id: loggedInUser._id,
      _id: loggedInUser._id,
      name: loggedInUser.name,
      email: loggedInUser.email,
      role: loggedInUser.role,
      organization: loggedInUser.organization,
      createdAt: loggedInUser.createdAt,
    },
    accessToken,
    refreshToken,
    token: accessToken, // Backward-compatibility
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, { httpOnly: true, secure: true })
    .cookie("refreshToken", refreshToken, { httpOnly: true, secure: true })
    .json(new ApiResponse(200, responseData, "Signed in successfully"));
});

/**
 * @desc Refresh Access Token using Refresh Token
 * @route POST /api/v1/auth/refresh-token
 */
export const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.body.refreshToken || req.cookies?.refreshToken;

  if (!incomingRefreshToken) {
    throw new ApiError(401, "Refresh token is missing");
  }

  try {
    const decodedToken = jwt.verify(incomingRefreshToken, REFRESH_TOKEN_SECRET);
    const user = await User.findById(decodedToken._id || decodedToken.id);

    if (!user) {
      throw new ApiError(401, "Invalid refresh token: User not found");
    }

    if (user.refreshToken !== incomingRefreshToken) {
      throw new ApiError(401, "Refresh token is expired or has been revoked");
    }

    // Token Rotation: Generate new Access and Refresh tokens
    const { accessToken, refreshToken: newRefreshToken } = await generateAccessAndRefreshTokens(
      user._id,
    );

    return res
      .status(200)
      .cookie("accessToken", accessToken, { httpOnly: true, secure: true })
      .cookie("refreshToken", newRefreshToken, { httpOnly: true, secure: true })
      .json(
        new ApiResponse(
          200,
          {
            accessToken,
            refreshToken: newRefreshToken,
            token: accessToken,
          },
          "Access token refreshed successfully",
        ),
      );
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(401, error?.message || "Invalid or expired refresh token");
  }
});

/**
 * @desc Logout user (clears refresh token in DB)
 * @route POST /api/v1/auth/logout
 */
export const logoutUser = asyncHandler(async (req, res) => {
  if (req.user?._id) {
    await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: { refreshToken: "" },
      },
      { new: true },
    );
  }

  return res
    .status(200)
    .clearCookie("accessToken")
    .clearCookie("refreshToken")
    .json(new ApiResponse(200, {}, "Logged out successfully"));
});

/**
 * @desc Get current user context
 * @route GET /api/v1/auth/me
 */
export const getCurrentUser = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Unauthorized context");
  }

  let dbUser = null;
  try {
    if (req.user._id || req.user.id) {
      dbUser = await User.findById(req.user._id || req.user.id).select("-password -refreshToken");
    }
  } catch (e) {}

  const user = dbUser || req.user;

  return res.status(200).json(new ApiResponse(200, user, "Current user retrieved successfully"));
});

/**
 * @desc Forgot password request placeholder
 * @route POST /api/v1/auth/forgot-password
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) {
    throw new ApiError(400, "Email is required");
  }
  return res
    .status(200)
    .json(new ApiResponse(200, null, "If that email exists, a password reset link has been sent"));
});

/**
 * @desc Reset password request placeholder
 * @route POST /api/v1/auth/reset-password
 */
export const resetPassword = asyncHandler(async (req, res) => {
  const { password } = req.body;
  if (!password) {
    throw new ApiError(400, "New password is required");
  }
  return res.status(200).json(new ApiResponse(200, null, "Password updated successfully"));
});
