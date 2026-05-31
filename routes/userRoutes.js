import express from "express";
import { getMe, updateMe, getAllUsers, updateRole, updateStatus } from "../controllers/userController.js";
import verifyToken from "../middleware/verifyToken.js";
import verifyAdmin from "../middleware/verifyAdmin.js";

const router = express.Router();

router.get("/me", verifyToken, getMe);
router.patch("/me", verifyToken, updateMe);
router.get("/", verifyToken, verifyAdmin, getAllUsers);
router.patch("/:id/role", verifyToken, verifyAdmin, updateRole);
router.patch("/:id/status", verifyToken, verifyAdmin, updateStatus);

export default router;
