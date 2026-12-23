import { Router } from "express";
import {
    createMeetup,
    getAllMeetups,
    updateMeetupStatus,
    deleteMeetup
} from "../controllers/meetup.controller.js";
import { verifyJWT, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = Router();

// Public: user schedules offline meetup
router.post("/", createMeetup);

// Protected routes (Admin and Manager)
router.use(verifyJWT, authorizeRoles("admin", "manager"));

router.get("/", getAllMeetups);
router.patch("/:id", updateMeetupStatus);
router.delete("/:id", authorizeRoles("admin"), deleteMeetup);

export default router;
