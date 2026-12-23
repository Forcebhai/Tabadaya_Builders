import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { ApiError } from "./utils/ApiError.js";

const app = express();

app.use(cors({
    origin: (origin, callback) => {
        // Return true to reflect the request origin, which complies with credentials: true
        callback(null, true);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ extended: true, limit: "25mb" }));
app.use(cookieParser());
app.use(express.static("public"));
app.use("/uploads", express.static("public/uploads"));
app.use("/temp", express.static("public/temp"));

// Routes import
import authRouter from "./routes/auth.routes.js";
import userRouter from "./routes/user.routes.js";
import propertyRouter from "./routes/property.routes.js";
import projectUpdateRouter from "./routes/projectUpdate.routes.js";
import meetupRouter from "./routes/meetup.routes.js";

// Routes declaration
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/properties", propertyRouter);
app.use("/api/v1/project-updates", projectUpdateRouter);
app.use("/api/v1/meetups", meetupRouter);

// Health check endpoint
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Tabadaya Builders High-Performance Real Estate API is running",
        timestamp: new Date().toISOString(),
        version: "1.0.0"
    });
});

// Centralized error handling middleware
app.use((err, req, res, next) => {
    if (err instanceof ApiError) {
        return res.status(err.statusCode).json({
            statusCode: err.statusCode,
            success: false,
            message: err.message,
            errors: err.errors
        });
    }

    console.error("Unhandled Server Error:", err);
    return res.status(500).json({
        statusCode: 500,
        success: false,
        message: err.message || "Internal Server Error"
    });
});

export { app };
