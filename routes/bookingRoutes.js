import express from "express";
import {
  getAvailableSlots, createBooking, getMyBookings,
  cancelMyBooking, getAllBookings, updateBookingStatus, getBookingStats,
} from "../controllers/bookingController.js";
import verifyToken from "../middleware/verifyToken.js";
import verifyAdmin from "../middleware/verifyAdmin.js";

const router = express.Router();

router.get("/available-slots", getAvailableSlots);
router.get("/stats", verifyToken, verifyAdmin, getBookingStats);
router.post("/", verifyToken, createBooking);
router.get("/my", verifyToken, getMyBookings);
router.patch("/my/:id/cancel", verifyToken, cancelMyBooking);
router.get("/", verifyToken, verifyAdmin, getAllBookings);
router.patch("/:id/status", verifyToken, verifyAdmin, updateBookingStatus);

export default router;
