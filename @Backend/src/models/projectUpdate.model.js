import mongoose, { Schema } from "mongoose";

const projectUpdateSchema = new Schema(
  {
    property: {
      type: Schema.Types.ObjectId,
      ref: "Property",
      required: true,
      index: true
    },
    manager: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    stage: {
      type: String,
      enum: [
        "Land Preparation & Permits",
        "Excavation & Foundation",
        "Structure & RCC Framing",
        "Brickwork & Masonry",
        "Electrical & Plumbing",
        "Finishing & Facade",
        "Interiors & Landscaping",
        "Inspection & Handover"
      ],
      default: "Structure & RCC Framing"
    },
    progressPercentage: {
      type: Number,
      min: 0,
      max: 100,
      required: true
    },
    notes: {
      type: String,
      required: true
    },
    photos: {
      type: [String], // Array of Cloudinary / image URLs
      default: []
    },
    videos: {
      type: [String], // Array of video URLs
      default: []
    }
  },
  { timestamps: true }
);

export const ProjectUpdate = mongoose.model("ProjectUpdate", projectUpdateSchema);
