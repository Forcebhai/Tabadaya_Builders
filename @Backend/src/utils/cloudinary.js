import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import path from "path";

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const uploadsFolder = "./public/uploads";
if (!fs.existsSync(uploadsFolder)) {
    fs.mkdirSync(uploadsFolder, { recursive: true });
}

const uploadOnCloudinary = async (localFilePath, resourceType = "auto", req = null) => {
    try {
        if (!localFilePath) return null;
        
        // If credentials are configured, attempt upload to Cloudinary
        if (process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET && process.env.CLOUDINARY_CLOUD_NAME) {
            try {
                const response = await cloudinary.uploader.upload(localFilePath, {
                    resource_type: resourceType,
                    folder: "tabadaya_builders"
                });
                if (fs.existsSync(localFilePath)) {
                    fs.unlinkSync(localFilePath);
                }
                return response;
            } catch (cloudErr) {
                console.warn("Cloudinary upload failed (using robust local storage fallback):", cloudErr.error?.message || cloudErr.message);
            }
        }

        // Robust Local Storage Fallback
        const fileName = path.basename(localFilePath);
        const targetPath = path.join(uploadsFolder, fileName);

        if (fs.existsSync(localFilePath)) {
            fs.copyFileSync(localFilePath, targetPath);
            try {
                fs.unlinkSync(localFilePath);
            } catch (e) {
                // ignore
            }
        }

        const host = req ? `${req.protocol}://${req.get("host")}` : (process.env.BACKEND_URL || "http://localhost:8000");
        const fullUrl = `${host}/uploads/${fileName}`;

        return {
            url: fullUrl,
            secure_url: fullUrl,
            resource_type: resourceType
        };
    } catch (error) {
        console.error("Storage upload error:", error);
        if (fs.existsSync(localFilePath)) {
            try {
                fs.unlinkSync(localFilePath);
            } catch (unlinkErr) {
                console.error("Failed to clean up file:", unlinkErr);
            }
        }
        return null;
    }
};

export { uploadOnCloudinary, cloudinary };

