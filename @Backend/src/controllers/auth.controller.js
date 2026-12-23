import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// @desc    Register a new user
// @route   POST /api/v1/auth/register
export const registerUser = asyncHandler(async (req, res) => {
    const { fullName, email, password, phone, role } = req.body;

    if (!fullName || !email || !password) {
        throw new ApiError(400, "Full name, email, and password are required");
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
        throw new ApiError(409, "User with this email already exists");
    }

    // Role cannot be arbitrarily set to admin via public registration
    const assignedRole = (role === "manager" || role === "user") ? role : "user";

    const user = await User.create({
        fullName,
        email: email.toLowerCase(),
        password,
        phone,
        role: assignedRole
    });

    const createdUser = await User.findById(user._id).select("-password");

    const token = user.generateAccessToken();

    return res.status(201).json(
        new ApiResponse(
            201,
            { user: createdUser, token },
            "User registered successfully"
        )
    );
});

// @desc    Login user / admin / manager
// @route   POST /api/v1/auth/login
export const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        throw new ApiError(400, "Email and password are required");
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
        throw new ApiError(404, "No account found with this email");
    }

    if (user.isBlocked) {
        throw new ApiError(403, "This account has been blocked by an administrator. Please contact Tabadaya Builders management.");
    }

    const isPasswordValid = await user.isPasswordCorrect(password);
    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid email or password");
    }

    const token = user.generateAccessToken();

    const loggedInUser = await User.findById(user._id).select("-password");

    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax"
    };

    return res
        .status(200)
        .cookie("accessToken", token, options)
        .json(
            new ApiResponse(
                200,
                { user: loggedInUser, token },
                `Welcome back, ${loggedInUser.fullName} (${loggedInUser.role})`
            )
        );
});

// @desc    Get current user profile
// @route   GET /api/v1/auth/me
export const getCurrentUser = asyncHandler(async (req, res) => {
    return res.status(200).json(
        new ApiResponse(200, req.user, "User details fetched successfully")
    );
});

// @desc    Logout
// @route   POST /api/v1/auth/logout
export const logoutUser = asyncHandler(async (req, res) => {
    return res
        .status(200)
        .clearCookie("accessToken")
        .json(new ApiResponse(200, {}, "Logged out successfully"));
});
