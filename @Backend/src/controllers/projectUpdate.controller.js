import { ProjectUpdate } from "../models/projectUpdate.model.js";
import { Property } from "../models/property.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// @desc    Get all project updates (or filtered by propertyId)
// @route   GET /api/v1/project-updates
export const getProjectUpdates = asyncHandler(async (req, res) => {
    const { propertyId } = req.query;
    const filter = {};
    if (propertyId) {
        filter.property = propertyId;
    }

    const updates = await ProjectUpdate.find(filter)
        .populate("property", "name category address image completionPercentage")
        .populate("manager", "fullName avatar designation")
        .sort({ createdAt: -1 });

    return res.status(200).json(
        new ApiResponse(200, updates, "Project updates retrieved successfully")
    );
});

// @desc    Create a new project update (Manager or Admin)
// @route   POST /api/v1/project-updates
export const createProjectUpdate = asyncHandler(async (req, res) => {
    const { propertyId, title, stage, progressPercentage, notes, photos, videos } = req.body;

    if (!propertyId || !title || !notes) {
        throw new ApiError(400, "Property ID, update title, and notes are required");
    }

    const property = await Property.findById(propertyId);
    if (!property) {
        throw new ApiError(404, "Target property not found");
    }

    // Role check: manager must be assigned unless admin
    if (req.user.role === "manager") {
        if (property.assignedManager) {
            if (property.assignedManager.toString() !== req.user._id.toString()) {
                throw new ApiError(403, "You can only post progress updates for properties assigned to you");
            }
        } else {
            property.assignedManager = req.user._id;
        }
    }

    const update = await ProjectUpdate.create({
        property: propertyId,
        manager: req.user._id,
        title,
        stage: stage || "Structure & RCC Framing",
        progressPercentage: Number(progressPercentage) || property.completionPercentage,
        notes,
        photos: Array.isArray(photos) ? photos : (photos ? [photos] : []),
        videos: Array.isArray(videos) ? videos : (videos ? [videos] : [])
    });

    // Automatically update the property's completion percentage if provided
    if (progressPercentage !== undefined && progressPercentage !== null) {
        property.completionPercentage = Math.min(100, Math.max(0, Number(progressPercentage)));
        if (property.completionPercentage === 100) {
            property.status = "Completed";
        }
        await property.save();
    }

    const populatedUpdate = await ProjectUpdate.findById(update._id)
        .populate("property", "name category image completionPercentage")
        .populate("manager", "fullName avatar designation");

    return res.status(201).json(
        new ApiResponse(201, populatedUpdate, "Project update posted successfully")
    );
});

// @desc    Delete a project update (Admin or authoring Manager)
// @route   DELETE /api/v1/project-updates/:id
export const deleteProjectUpdate = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const update = await ProjectUpdate.findById(id);
    if (!update) {
        throw new ApiError(404, "Project update not found");
    }

    if (req.user.role !== "admin" && update.manager.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You are not authorized to delete this update");
    }

    await ProjectUpdate.findByIdAndDelete(id);

    return res.status(200).json(
        new ApiResponse(200, {}, "Project update deleted successfully")
    );
});
