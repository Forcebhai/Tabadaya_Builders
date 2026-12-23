import { Router } from "express";
import {
    getAllUsers,
    createUserByAdmin,
    toggleBlockUser,
    updateUser,
    deleteUser,
    getActiveManagers
} from "../controllers/user.controller.js";
import { verifyJWT, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = Router();

// Public / Authenticated route to get manager list for property cards / team assignment
router.get("/managers", getActiveManagers);

// Admin-only management endpoints
router.use(verifyJWT, authorizeRoles("admin"));

router.route("/")
    .get(getAllUsers)
    .post(createUserByAdmin);

router.route("/:id")
    .put(updateUser)
    .delete(deleteUser);

router.patch("/:id/block", toggleBlockUser);

export default router;
