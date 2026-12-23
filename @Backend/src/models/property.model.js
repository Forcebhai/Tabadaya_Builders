import mongoose, { Schema } from "mongoose";

const propertySchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Project name is required"],
      trim: true,
      index: true
    },
    tagline: {
      type: String,
      trim: true,
      default: "Exclusive Architectural Masterpiece"
    },
    price: {
      type: String,
      required: true,
      trim: true
    },
    numericPrice: {
      type: Number,
      required: true,
      index: true
    },
    address: {
      type: String,
      required: true,
      trim: true
    },
    city: {
      type: String,
      default: "Bhubaneswar",
      trim: true
    },
    category: {
      type: String,
      enum: ["Villa", "Apartment", "Commercial", "Residential", "Penthouse", "Townhouse"],
      default: "Villa",
      required: true
    },
    status: {
      type: String,
      enum: ["Upcoming", "Under Construction", "Ready to Move", "Completed"],
      default: "Under Construction"
    },
    beds: {
      type: Number,
      required: true,
      default: 3
    },
    baths: {
      type: Number,
      required: true,
      default: 2
    },
    area: {
      type: String,
      required: true,
      default: "15 x 20 m"
    },
    sqft: {
      type: Number,
      required: true,
      default: 1800
    },
    image: {
      type: String, // Main cover image / Cloudinary URL
      required: true
    },
    images: {
      type: [String], // Gallery photo URLs
      default: []
    },
    videoUrl: {
      type: String, // Video tour URL (Cloudinary video, direct MP4, or YouTube embed)
      default: ""
    },
    virtualTourUrl: {
      type: String,
      default: ""
    },
    yield: {
      type: String,
      default: "9.5%"
    },
    completionPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    expectedCompletionDate: {
      type: String,
      default: "December 2026"
    },
    coordinates: {
      x: { type: Number, default: 50 },
      y: { type: Number, default: 50 }
    },
    featured: {
      type: Boolean,
      default: false,
      index: true
    },
    rating: {
      type: Number,
      default: 4.8
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    longDescription: {
      type: String,
      trim: true
    },
    amenities: {
      type: [String],
      default: [
        "24/7 Concierge & Security",
        "Infinity Pool",
        "Private Landscaped Garden",
        "Smart Home Automation",
        "EV Charging Stations",
        "Designer Clubhouse"
      ]
    },
    assignedManager: {
      type: Schema.Types.ObjectId,
      ref: "User"
    },
    projectType: {
      type: String,
      default: "Luxury Residential High-Rise"
    },
    possessionDate: {
      type: String,
      default: "December 2027"
    },
    reraNumber: {
      type: String,
      default: "RERA/PRJ/2026/0894"
    },
    keyHighlights: {
      type: [String],
      default: [
        "Vastu-compliant architectural layouts with 100% natural cross-ventilation",
        "Seismic Zone-V resistant structural framing with M50 grade concrete",
        "Triple-height grand entrance lobby with Italian statuario marble accents",
        "Automated multi-tier security with AI facial recognition turnstiles"
      ]
    },
    nearbyLocations: {
      type: [String],
      default: [
        "Infocity IT & Financial District — 5 mins (1.8 km)",
        "Apollo Multispecialty Hospital — 8 mins (3.2 km)",
        "International Airport (BBI) — 18 mins (9.5 km)",
        "KIIT & Silicon University Campuses — 6 mins (2.4 km)"
      ]
    },
    connectivity: {
      type: [String],
      default: [
        "Direct frontage on 200-ft 6-Lane Expressway Corridor",
        "Upcoming Phase-1 Metro Line Station right outside the gate",
        "Helipad landing clearance for executive charters"
      ]
    },
    locationDetails: {
      fullAddress: { type: String, default: "" },
      area: { type: String, default: "Patia" },
      city: { type: String, default: "Bhubaneswar" },
      state: { type: String, default: "Odisha" },
      pinCode: { type: String, default: "751024" },
      mapUrl: { type: String, default: "" }
    },
    mediaGallery: [
      {
        url: { type: String, required: true },
        type: { type: String, enum: ["image", "video"], default: "image" },
        caption: { type: String, default: "" },
        isCover: { type: Boolean, default: false }
      }
    ],
    towers: [
      {
        name: { type: String, default: "Tower A" },
        totalFloors: { type: Number, default: 20 },
        flatsPerFloor: { type: Number, default: 8 },
        flats: [
          {
            flatNumber: { type: String, required: true },
            floor: { type: Number, required: true },
            unitIndex: { type: Number, required: true },
            configuration: { type: String, default: "3 BHK" },
            area: { type: String, default: "1,450 sq.ft" },
            price: { type: String, default: "₹1.40 Cr" },
            numericPrice: { type: Number, default: 14000000 },
            status: {
              type: String,
              enum: ["Available", "Under Booking", "Sold"],
              default: "Available"
            },
            customer: {
              name: { type: String, default: "" },
              phone: { type: String, default: "" },
              email: { type: String, default: "" }
            },
            booking: {
              bookingDate: { type: String, default: "" },
              bookingAmount: { type: String, default: "" },
              paymentStatus: { type: String, default: "" },
              bookingExpiry: { type: String, default: "" },
              documents: {
                agreement: { type: String, default: "Pending" },
                kyc: { type: String, default: "Pending" },
                bookingForm: { type: String, default: "Pending" },
                saleDeed: { type: String, default: "Pending" }
              }
            }
          }
        ]
      }
    ],
    agent: {
      name: { type: String, default: "Tabadaya Architectural Team" },
      title: { type: String, default: "Senior Project Director" },
      avatar: { type: String, default: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80" },
      phone: { type: String, default: "+91 98765 43210" },
      email: { type: String, default: "projects@tabadaya.com" }
    }
  },
  { timestamps: true }
);

export const Property = mongoose.model("Property", propertySchema);
