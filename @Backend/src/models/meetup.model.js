import mongoose, { Schema } from "mongoose";

const meetupSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true
    },
    property: {
      type: Schema.Types.ObjectId,
      ref: "Property"
    },
    propertyName: {
      type: String,
      default: "General Consultation"
    },
    preferredDate: {
      type: String,
      required: [true, "Preferred date is required"]
    },
    preferredTime: {
      type: String,
      default: "Morning (10:00 AM - 1:00 PM)"
    },
    meetupType: {
      type: String,
      default: "Site Visit & Walkthrough",
      trim: true
    },
    message: {
      type: String,
      default: ""
    },
    flatNumber: {
      type: String,
      default: ""
    },
    location: {
      type: String,
      default: "Project Site Office"
    },
    attendees: {
      type: Number,
      default: 2
    },
    notes: {
      type: String,
      default: ""
    },
    status: {
      type: String,
      enum: ["Scheduled", "Confirmed", "Completed", "Cancelled", "Rescheduled", "Pending"],
      default: "Scheduled",
      index: true
    },
    adminNotes: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

export const Meetup = mongoose.model("Meetup", meetupSchema);
