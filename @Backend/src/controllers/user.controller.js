import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// @desc    Get all users / managers (Admin only)
// @route   GET /api/v1/users
export const getAllUsers = asyncHandler(async (req, res) => {
    const { role, search, isBlocked } = req.query;
    const filter = {};

    if (role) {
        filter.role = role;
    }
    if (isBlocked !== undefined) {
        filter.isBlocked = isBlocked === "true";
    }
    if (search) {
        filter.$or = [
            { fullName: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
            { phone: { $regex: search, $options: "i" } }
        ];
    }

    const users = await User.find(filter).select("-password").sort({ createdAt: -1 });

    return res.status(200).json(
        new ApiResponse(200, users, "Users retrieved successfully")
    );
});

// @desc    Create new manager or user (Admin only)
// @route   POST /api/v1/users
export const createUserByAdmin = asyncHandler(async (req, res) => {
    const { fullName, email, password, role, phone, designation } = req.body;

    if (!fullName || !email || !password) {
        throw new ApiError(400, "Full name, email, and password are required");
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
        throw new ApiError(409, "User with this email already exists");
    }

    const user = await User.create({
        fullName,
        email: email.toLowerCase(),
        password,
        role: role || "manager",
        phone: phone || "",
        designation: designation || (role === "manager" ? "Project Site Manager" : "Client")
    });

    const createdUser = await User.findById(user._id).select("-password");

    return res.status(201).json(
        new ApiResponse(201, createdUser, `New ${createdUser.role} created successfully`)
    );
});

// @desc    Toggle block/unblock user status (Admin only)
// @route   PATCH /api/v1/users/:id/block
export const toggleBlockUser = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (id === req.user._id.toString()) {
        throw new ApiError(400, "You cannot block yourself as an administrator!");
    }

    const user = await User.findById(id);
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    user.isBlocked = !user.isBlocked;
    await user.save();

    return res.status(200).json(
        new ApiResponse(
            200,
            { _id: user._id, fullName: user.fullName, isBlocked: user.isBlocked },
            `User ${user.fullName} has been ${user.isBlocked ? "BLOCKED" : "UNBLOCKED"} successfully`
        )
    );
});

// @desc    Update user details (Admin only)
// @route   PUT /api/v1/users/:id
export const updateUser = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { fullName, phone, role, designation, isBlocked } = req.body;

    const user = await User.findById(id);
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    if (fullName) user.fullName = fullName;
    if (phone !== undefined) user.phone = phone;
    if (role && ["admin", "manager", "user"].includes(role)) user.role = role;
    if (designation) user.designation = designation;
    if (isBlocked !== undefined) user.isBlocked = Boolean(isBlocked);

    await user.save();
    const updated = await User.findById(id).select("-password");

    return res.status(200).json(
        new ApiResponse(200, updated, "User updated successfully")
    );
});

// @desc    Delete user / manager (Admin only)
// @route   DELETE /api/v1/users/:id
export const deleteUser = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (id === req.user._id.toString()) {
        throw new ApiError(400, "You cannot delete your own admin account!");
    }

    const user = await User.findByIdAndDelete(id);
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    return res.status(200).json(
        new ApiResponse(200, {}, `User ${user.fullName} deleted successfully`)
    );
});

// @desc    Get active managers list (for project assignment)
// @route   GET /api/v1/users/managers
export const getActiveManagers = asyncHandler(async (req, res) => {
    const managers = await User.find({ role: "manager", isBlocked: false }).select("fullName email phone designation avatar");
    return res.status(200).json(
        new ApiResponse(200, managers, "Active managers retrieved")
    );
});
