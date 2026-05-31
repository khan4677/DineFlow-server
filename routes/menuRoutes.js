import express from "express";
import { getMenuItems, getFeaturedItems, getMenuItem, createMenuItem, updateMenuItem, deleteMenuItem } from "../controllers/menuController.js";
import verifyToken from "../middleware/verifyToken.js";
import verifyAdmin from "../middleware/verifyAdmin.js";

const router = express.Router();

router.get("/", getMenuItems);
router.get("/featured", getFeaturedItems);
router.get("/:id", getMenuItem);
router.post("/", verifyToken, verifyAdmin, createMenuItem);
router.patch("/:id", verifyToken, verifyAdmin, updateMenuItem);
router.delete("/:id", verifyToken, verifyAdmin, deleteMenuItem);

export default router;
