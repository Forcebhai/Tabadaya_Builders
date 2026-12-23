import mongoose from "mongoose";
import dns from "dns";
import { DB_NAME } from "../constants.js";
import { User } from "../models/user.model.js";
import { Property } from "../models/property.model.js";
import { ProjectUpdate } from "../models/projectUpdate.model.js";

// Ensure DNS SRV records resolve smoothly on Windows / all ISP networks
try {
    dns.setServers(["8.8.8.8", "1.1.1.1", "8.8.4.4"]);
} catch (e) {
    console.log("DNS setServers notice:", e.message);
}

const seedInitialData = async () => {
    try {
        // 1. Check & Seed Admin
        const adminExists = await User.findOne({ role: "admin" });
        let adminUser;
        if (!adminExists) {
            adminUser = await User.create({
                fullName: "Tabadaya Admin Executive",
                email: "admin@tabadaya.com",
                password: "Admin@123",
                role: "admin",
                phone: "+91 99370 12345",
                designation: "Managing Director"
            });
            console.log("👑 Default Admin seeded: admin@tabadaya.com / Admin@123");
        } else {
            adminUser = adminExists;
        }

        // 2. Check & Seed Manager
        const managerExists = await User.findOne({ role: "manager" });
        let managerUser;
        if (!managerExists) {
            managerUser = await User.create({
                fullName: "Vikramaditya Patnaik",
                email: "manager@tabadaya.com",
                password: "Manager@123",
                role: "manager",
                phone: "+91 98610 54321",
                designation: "Chief Site Construction Manager"
            });
            console.log("👷 Default Manager seeded: manager@tabadaya.com / Manager@123");
        } else {
            managerUser = managerExists;
        }

        // 3. Check & Seed Properties
        const propertyCount = await Property.countDocuments();
        if (propertyCount === 0) {
            const initialProperties = [
                {
                    name: "Tabadaya Imperial Crest",
                    tagline: "Ultra-Luxury Waterfront Villas with Private Infinity Edge Pools",
                    price: "₹3.85 Cr",
                    numericPrice: 38500000,
                    address: "Plot 104, Marine Drive Boulevard, Patia",
                    city: "Bhubaneswar",
                    category: "Villa",
                    status: "Under Construction",
                    beds: 5,
                    baths: 5,
                    area: "20 x 28 m",
                    sqft: 4800,
                    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
                    images: [
                        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
                        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
                        "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80",
                        "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80"
                    ],
                    videoUrl: "https://www.youtube.com/embed/ScMzIvxBSi4", // Architectural luxury villa tour
                    yield: "14.2% Est. ROI",
                    completionPercentage: 68,
                    expectedCompletionDate: "November 2026",
                    coordinates: { x: 35, y: 42 },
                    featured: true,
                    rating: 4.95,
                    description: "A triumph of tropical modernism, Tabadaya Imperial Crest presents five bespoke master-suite residences crafted from imported Italian Travertine, cantilevered teak balconies, and an Olympic-spec infinity edge pool overlooking serene lake views.",
                    longDescription: "Engineered with seismic-grade steel superstructure and European thermal acoustic glazing, Imperial Crest brings Dubai and Miami architectural standards to the region. Featuring sub-zero climate-controlled cellars, private elevator cores, automated smart building ecosystems, and an exclusive subterranean private parking bay for 4 vehicles.",
                    amenities: [
                        "Private Temperature-Controlled Infinity Pool",
                        "Automated Savant Smart-Home System",
                        "Imported Italian Marble & Statuario Flooring",
                        "Double-Height 24ft Glass Grand Salon",
                        "Dedicated Butler & Valet Quarters",
                        "EV Fast-Charging Hubs",
                        "Private Rooftop Helipad Access"
                    ],
                    assignedManager: managerUser?._id,
                    agent: {
                        name: "Vikramaditya Patnaik",
                        title: "Lead Architectural Director",
                        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80",
                        phone: "+91 98610 54321",
                        email: "vikram@tabadaya.com"
                    }
                },
                {
                    name: "Tabadaya Sovereign Sky Residences",
                    tagline: "Panoramic Penthouse Sky Lofts with 360-Degree Horizon Views",
                    price: "₹2.20 Cr",
                    numericPrice: 22000000,
                    address: "Tower A, Financial Highstreet, Infocity",
                    city: "Bhubaneswar",
                    category: "Penthouse",
                    status: "Ready to Move",
                    beds: 4,
                    baths: 4,
                    area: "18 x 22 m",
                    sqft: 3400,
                    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
                    images: [
                        "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
                        "https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1200&q=80",
                        "https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=1200&q=80"
                    ],
                    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Showcase video
                    yield: "11.8% Yield",
                    completionPercentage: 100,
                    expectedCompletionDate: "Ready for Possession",
                    coordinates: { x: 58, y: 30 },
                    featured: true,
                    rating: 4.88,
                    description: "Towering high above the urban skyline, Sovereign Sky Residences is Tabadaya Builders' flagship high-rise masterpiece. Designed for visionary industrialists and top tier corporate leaders.",
                    longDescription: "Enjoy dual-key elevators opening directly into private foyers, wraparound glass terraces, acoustic insulation glass, and an ultra-exclusive Sky Club with cantilevered glass floor viewing deck on the 32nd floor.",
                    amenities: [
                        "Private Keycard Direct Elevator",
                        "32nd Floor Heated Sky Lounge",
                        "Bespoke Poggenpohl German Kitchens",
                        "Full Backup 100% Green Power Microgrid",
                        "Indoor Squash and Golf Simulator"
                    ],
                    assignedManager: managerUser?._id,
                    agent: {
                        name: "Ananya Mohapatra",
                        title: "Luxury Portfolio Consultant",
                        avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&h=150&q=80",
                        phone: "+91 97760 88990",
                        email: "ananya@tabadaya.com"
                    }
                },
                {
                    name: "Tabadaya Aurelia Botanical Estate",
                    tagline: "Eco-Luxury Sustainable Gated Township Wrapped in Forest Canopies",
                    price: "₹1.45 Cr",
                    numericPrice: 14500000,
                    address: "Green Corridor, Chandaka Valley",
                    city: "Bhubaneswar",
                    category: "Residential",
                    status: "Under Construction",
                    beds: 3,
                    baths: 3,
                    area: "14 x 18 m",
                    sqft: 2250,
                    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
                    images: [
                        "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80",
                        "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80"
                    ],
                    videoUrl: "https://www.youtube.com/embed/ysz5S6PUM-U",
                    yield: "12.4% Est. ROI",
                    completionPercentage: 45,
                    expectedCompletionDate: "March 2027",
                    coordinates: { x: 22, y: 64 },
                    featured: true,
                    rating: 4.92,
                    description: "A harmonious sanctuary designed with zero-carbon footprint aspirations, incorporating native timber, natural airflow ventilation corridors, and rainwater bio-swales.",
                    longDescription: "Aurelia Botanical Estate blends nature preservation with ultra-modern comforts. Every villa enjoys its own micro-orchard, solar glass pergolas, and filtered pure-spring water network.",
                    amenities: [
                        "Bio-filtered Swimming Lagoon",
                        "Solar Perovskite Roofing Grids",
                        "4-Acre Native Forest Jogging Track",
                        "Organic Hydroponic Farm to Table Center",
                        "Pet Spa & Wellness Park"
                    ],
                    assignedManager: managerUser?._id,
                    agent: {
                        name: "Vikramaditya Patnaik",
                        title: "Lead Architectural Director",
                        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80",
                        phone: "+91 98610 54321",
                        email: "vikram@tabadaya.com"
                    }
                },
                {
                    name: "Tabadaya Horizon Corporate Plaza",
                    tagline: "Grade-A Commercial IT & Financial Tower with LEED Platinum Specs",
                    price: "₹5.50 Cr",
                    numericPrice: 55000000,
                    address: "Tech Hub Boulevard, Chandrasekharpur",
                    city: "Bhubaneswar",
                    category: "Commercial",
                    status: "Upcoming",
                    beds: 0,
                    baths: 6,
                    area: "40 x 50 m",
                    sqft: 12000,
                    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
                    images: [
                        "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
                        "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80"
                    ],
                    videoUrl: "https://www.youtube.com/embed/5qap5aO4i9A",
                    yield: "15.8% Rental Yield",
                    completionPercentage: 15,
                    expectedCompletionDate: "Q3 2027",
                    coordinates: { x: 70, y: 55 },
                    featured: false,
                    rating: 4.85,
                    description: "Next-generation corporate park engineered for global tech firms, fintech enterprises, and venture headquarters with high-speed fiber ring and touchless biometric turnstiles.",
                    longDescription: "Horizon Corporate Plaza features double-glazed acoustic curtain walls, column-free floor plates offering maximum interior flexibility, 12 high-speed destination-dispatch elevators, and an executive rooftop auditorium.",
                    amenities: [
                        "LEED Platinum Certified Green Infrastructure",
                        "Column-Free Flexible Floor Plates",
                        "High-Speed Destination Controlled Elevators",
                        "Executive Helipad & Multi-Level Basements",
                        "Food Atrium & Amphitheatre"
                    ],
                    assignedManager: managerUser?._id,
                    agent: {
                        name: "Ananya Mohapatra",
                        title: "Commercial Asset Director",
                        avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&h=150&q=80",
                        phone: "+91 97760 88990",
                        email: "ananya@tabadaya.com"
                    }
                }
            ];

            const createdProps = await Property.insertMany(initialProperties);
            console.log(`🏡 Seeded ${createdProps.length} flagship real estate projects.`);

            // Seed sample project updates for the first property
            await ProjectUpdate.create([
                {
                    property: createdProps[0]._id,
                    manager: managerUser._id,
                    title: "Superstructure Level 4 Casting Complete",
                    stage: "Structure & RCC Framing",
                    progressPercentage: 68,
                    notes: "Successfully completed structural pour for 4th floor cantilevered wing with M45 grade self-compacting concrete. Post-tensioning cables tensioned to full load specifications. MEP conduit installation commenced on levels 1 and 2.",
                    photos: [
                        "https://images.unsplash.com/photo-1541888946425-d0fbb186156a?auto=format&fit=crop&w=1200&q=80",
                        "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80"
                    ],
                    videos: []
                },
                {
                    property: createdProps[0]._id,
                    manager: managerUser._id,
                    title: "Foundation & Subterranean Waterproofing Verified",
                    stage: "Excavation & Foundation",
                    progressPercentage: 40,
                    notes: "Completed deep pile foundation drilling and subterranean waterproofing membrane application. 3rd party geotechnical inspection passed with 100% compliance rating.",
                    photos: [
                        "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=1200&q=80"
                    ],
                    videos: []
                }
            ]);
            console.log("🏗️ Seeded milestone construction updates for Tabadaya Imperial Crest.");
        }
    } catch (err) {
        console.error("Error during initial seeding:", err.message);
    }
};

const connectDB = async () => {
    const srvUri = process.env.MONGODB_URL;
    const directUri = process.env.DIRECT_MONGODB_URL;

    if (!srvUri && !directUri) {
        console.error("❌ MONGODB connection FAILED: Set MONGODB_URL (or DIRECT_MONGODB_URL) in your environment.");
        process.exit(1);
    }

    try {
        if (!srvUri) {
            throw new Error("MONGODB_URL is not set");
        }
        console.log("🔄 Connecting to MongoDB Atlas cluster...");
        const connectionInstance = await mongoose.connect(srvUri, {
            dbName: DB_NAME || "tabadaya_builders",
            serverSelectionTimeoutMS: 6000
        });
        console.log(`✅ MongoDB Connected! DB Host: ${connectionInstance.connection.host}`);
        await seedInitialData();
    } catch (error) {
        if (!directUri) {
            console.error("❌ MONGODB connection FAILED: ", error.message);
            process.exit(1);
        }
        console.warn("⚠️ SRV connect failed (" + error.message + "), falling back to direct replica set URL...");
        try {
            const fallbackInstance = await mongoose.connect(directUri, {
                dbName: DB_NAME || "tabadaya_builders",
                serverSelectionTimeoutMS: 8000
            });
            console.log(`✅ MongoDB Connected via Direct ReplicaSet! DB Host: ${fallbackInstance.connection.host}`);
            await seedInitialData();
        } catch (directError) {
            console.error("❌ MONGODB connection FAILED: ", directError.message);
            process.exit(1);
        }
    }
};

export default connectDB;
