import { Meetup } from "../models/meetup.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// @desc    Submit a request to schedule an offline meetup / site visit
// @route   POST /api/v1/meetups
export const createMeetup = asyncHandler(async (req, res) => {
    const { name, email, phone, property, propertyName, preferredDate, preferredTime, meetupType, message } = req.body;

    if (!name || !email || !phone || !preferredDate) {
        throw new ApiError(400, "Name, email, phone number, and preferred date are required.");
    }

    const meetup = await Meetup.create({
        name,
        email: email.toLowerCase(),
        phone,
        property: property || null,
        propertyName: propertyName || "General Real Estate Consultation",
        preferredDate,
        preferredTime: preferredTime || "Morning (10:00 AM - 1:00 PM)",
        meetupType: meetupType || "Site Visit & Walkthrough",
        message: message || ""
    });

    return res.status(201).json(
        new ApiResponse(201, meetup, "Your offline meetup request has been scheduled! Our team will contact you shortly.")
    );
});

// @desc    Get all meetup requests (Admin & Manager)
// @route   GET /api/v1/meetups
export const getAllMeetups = asyncHandler(async (req, res) => {
    const { status, search } = req.query;
    const filter = {};

    if (status && status !== "All") {
        filter.status = status;
    }
    if (search) {
        filter.$or = [
            { name: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
            { phone: { $regex: search, $options: "i" } },
            { propertyName: { $regex: search, $options: "i" } }
        ];
    }

    const meetups = await Meetup.find(filter)
        .populate("property", "name address image")
        .sort({ createdAt: -1 });

    return res.status(200).json(
        new ApiResponse(200, meetups, "Meetup requests retrieved successfully")
    );
});

// @desc    Update meetup status / notes (Admin & Manager)
// @route   PATCH /api/v1/meetups/:id
export const updateMeetupStatus = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    const meetup = await Meetup.findById(id);
    if (!meetup) {
        throw new ApiError(404, "Meetup request not found");
    }

    if (status) meetup.status = status;
    if (adminNotes !== undefined) meetup.adminNotes = adminNotes;

    await meetup.save();

    return res.status(200).json(
        new ApiResponse(200, meetup, `Meetup status updated to ${meetup.status}`)
    );
});

// @desc    Delete meetup request (Admin only)
// @route   DELETE /api/v1/meetups/:id
export const deleteMeetup = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const meetup = await Meetup.findByIdAndDelete(id);
    if (!meetup) {
        throw new ApiError(404, "Meetup request not found");
    }

    return res.status(200).json(
        new ApiResponse(200, {}, "Meetup request deleted successfully")
    );
});
