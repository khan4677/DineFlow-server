import express from "express";
import { getTestimonials, createTestimonial, getAllTestimonials, approveTestimonial, deleteTestimonial } from "../controllers/testimonialController.js";
import verifyToken from "../middleware/verifyToken.js";
import verifyAdmin from "../middleware/verifyAdmin.js";

const router = express.Router();

router.get("/", getTestimonials);
router.post("/", verifyToken, createTestimonial);
router.get("/all", verifyToken, verifyAdmin, getAllTestimonials);
router.patch("/:id/approve", verifyToken, verifyAdmin, approveTestimonial);
router.delete("/:id", verifyToken, verifyAdmin, deleteTestimonial);

export default router;
