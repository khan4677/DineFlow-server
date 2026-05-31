import express from "express";
import { createOrder, getMyOrders, getMyOrderById, getAllOrders, updateOrderStatus, getOrderStats } from "../controllers/orderController.js";
import verifyToken from "../middleware/verifyToken.js";
import verifyAdmin from "../middleware/verifyAdmin.js";

const router = express.Router();

router.post("/", verifyToken, createOrder);
router.get("/my", verifyToken, getMyOrders);
router.get("/my/:id", verifyToken, getMyOrderById);
router.get("/stats", verifyToken, verifyAdmin, getOrderStats);
router.get("/", verifyToken, verifyAdmin, getAllOrders);
router.patch("/:id/status", verifyToken, verifyAdmin, updateOrderStatus);

export default router;
