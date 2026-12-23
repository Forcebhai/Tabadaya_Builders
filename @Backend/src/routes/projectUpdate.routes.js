import { Router } from "express";
import {
    getProjectUpdates,
    createProjectUpdate,
    deleteProjectUpdate
} from "../controllers/projectUpdate.controller.js";
import { verifyJWT, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = Router();

// Public route to view construction updates & progress
router.get("/", getProjectUpdates);

// Protected routes (Admin and Manager)
router.use(verifyJWT, authorizeRoles("admin", "manager"));

router.post("/", createProjectUpdate);
router.delete("/:id", deleteProjectUpdate);

export default router;
