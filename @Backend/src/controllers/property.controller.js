import { Property } from "../models/property.model.js";
import { ProjectUpdate } from "../models/projectUpdate.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

// @desc    Get all properties with filtering, search, and sorting
// @route   GET /api/v1/properties
export const getProperties = asyncHandler(async (req, res) => {
    const { category, status, featured, minPrice, maxPrice, search, sort, managerId } = req.query;
    const filter = {};

    if (category && category !== "All") {
        filter.category = category;
    }
    if (status && status !== "All") {
        filter.status = status;
    }
    if (featured !== undefined) {
        filter.featured = featured === "true";
    }
    if (managerId) {
        filter.assignedManager = managerId;
    }
    if (minPrice || maxPrice) {
        filter.numericPrice = {};
        if (minPrice) filter.numericPrice.$gte = Number(minPrice);
        if (maxPrice) filter.numericPrice.$lte = Number(maxPrice);
    }
    if (search) {
        filter.$or = [
            { name: { $regex: search, $options: "i" } },
            { address: { $regex: search, $options: "i" } },
            { city: { $regex: search, $options: "i" } },
            { description: { $regex: search, $options: "i" } }
        ];
    }

    let query = Property.find(filter).populate("assignedManager", "fullName email phone avatar designation");

    // Sorting
    if (sort === "price-asc") {
        query = query.sort({ numericPrice: 1 });
    } else if (sort === "price-desc") {
        query = query.sort({ numericPrice: -1 });
    } else if (sort === "rating") {
        query = query.sort({ rating: -1 });
    } else {
        query = query.sort({ createdAt: -1 });
    }

    const properties = await query.exec();

    return res.status(200).json(
        new ApiResponse(200, properties, "Properties retrieved successfully")
    );
});

// @desc    Get single property by ID with latest project updates
// @route   GET /api/v1/properties/:id
export const getPropertyById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const property = await Property.findById(id).populate("assignedManager", "fullName email phone avatar designation");
    if (!property) {
        throw new ApiError(404, "Property not found");
    }

    // Also fetch project updates for this property
    const updates = await ProjectUpdate.find({ property: id })
        .populate("manager", "fullName avatar designation")
        .sort({ createdAt: -1 });

    return res.status(200).json(
        new ApiResponse(200, { property, updates }, "Property details fetched successfully")
    );
});

// @desc    Create a new property / project
// @route   POST /api/v1/properties
export const createProperty = asyncHandler(async (req, res) => {
    const data = { ...req.body };

    // If manager created it, auto-assign manager if not specified
    if (req.user && req.user.role === "manager" && !data.assignedManager) {
        data.assignedManager = req.user._id;
    }

    if (!data.name || !data.price || !data.numericPrice || !data.address || !data.description) {
        throw new ApiError(400, "Name, price, numeric price, address, and description are required.");
    }

    // Default image if none provided
    if (!data.image) {
        data.image = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80";
    }

    const property = await Property.create(data);

    return res.status(201).json(
        new ApiResponse(201, property, "Property / Project created successfully")
    );
});

// @desc    Update property (Admin: everything; Manager: if assigned or admin)
// @route   PUT /api/v1/properties/:id
export const updateProperty = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const property = await Property.findById(id);

    if (!property) {
        throw new ApiError(404, "Property not found");
    }

    // Authorization check
    if (req.user.role === "manager") {
        const assignedManagerId = property.assignedManager?._id 
            ? property.assignedManager._id.toString() 
            : property.assignedManager?.toString();

        if (assignedManagerId && assignedManagerId !== req.user._id.toString()) {
            throw new ApiError(403, "You can only update projects assigned to you");
        }
        if (!property.assignedManager) {
            req.body.assignedManager = req.user._id;
        }
    }

    // Cleanse immutable fields & normalize types
    delete req.body._id;
    delete req.body.id;
    delete req.body.createdAt;
    delete req.body.updatedAt;

    if (req.body.assignedManager && typeof req.body.assignedManager === 'object') {
        req.body.assignedManager = req.body.assignedManager._id || req.body.assignedManager;
    }

    const updatedProperty = await Property.findByIdAndUpdate(
        id,
        { $set: req.body },
        { new: true, runValidators: true }
    ).populate("assignedManager", "fullName email phone avatar designation");

    return res.status(200).json(
        new ApiResponse(200, updatedProperty, "Property updated successfully")
    );
});

// @desc    Delete a property (Admin or assigned Manager)
// @route   DELETE /api/v1/properties/:id
export const deleteProperty = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const property = await Property.findById(id);
    if (!property) {
        throw new ApiError(404, "Property not found");
    }

    if (req.user.role === "manager") {
        if (property.assignedManager && property.assignedManager.toString() !== req.user._id.toString()) {
            throw new ApiError(403, "You can only delete projects assigned to you");
        }
    }

    await Property.findByIdAndDelete(id);

    // Also clean up any project updates associated with this property
    await ProjectUpdate.deleteMany({ property: id });

    return res.status(200).json(
        new ApiResponse(200, {}, `Project '${property.name}' deleted successfully`)
    );
});

// @desc    Upload media (photo or video) to Cloudinary
// @route   POST /api/v1/properties/upload-media
export const uploadMedia = asyncHandler(async (req, res) => {
    if (!req.file) {
        throw new ApiError(400, "No file uploaded");
    }

    const resourceType = req.file.mimetype.startsWith("video/") ? "video" : "image";
    const result = await uploadOnCloudinary(req.file.path, resourceType, req);

    if (!result) {
        throw new ApiError(500, "Failed to upload media");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                url: result.secure_url || result.url,
                resourceType
            },
            "Media uploaded successfully"
        )
    );
});
