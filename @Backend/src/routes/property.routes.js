import { Router } from "express";
import {
    getProperties,
    getPropertyById,
    createProperty,
    updateProperty,
    deleteProperty,
    uploadMedia
} from "../controllers/property.controller.js";
import { verifyJWT, authorizeRoles } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

// Public routes
router.route("/").get(getProperties);
router.route("/:id").get(getPropertyById);

// Protected routes (Admin and Manager)
router.use(verifyJWT);

// Upload media (photos/videos) to Cloudinary
router.post(
    "/upload-media",
    authorizeRoles("admin", "manager"),
    upload.single("media"),
    uploadMedia
);

// Create property
router.post(
    "/",
    authorizeRoles("admin", "manager"),
    createProperty
);

// Update property
router.put(
    "/:id",
    authorizeRoles("admin", "manager"),
    updateProperty
);

// Delete property (Admin and Manager for assigned properties)
router.delete(
    "/:id",
    authorizeRoles("admin", "manager"),
    deleteProperty
);

export default router;
