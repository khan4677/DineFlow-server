import express from "express";
import { createReview, getReviewsByItem, deleteReview } from "../controllers/reviewController.js";
import verifyToken from "../middleware/verifyToken.js";
import verifyAdmin from "../middleware/verifyAdmin.js";

const router = express.Router();

router.post("/", verifyToken, createReview);
router.get("/menu/:menuItemId", getReviewsByItem);
router.delete("/:id", verifyToken, verifyAdmin, deleteReview);

export default router;
