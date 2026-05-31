import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  table: { type: mongoose.Schema.Types.ObjectId, ref: "Table", required: true },
  guestName: { type: String, required: true },
  guestPhone: { type: String, required: true },
  guestEmail: { type: String, required: true },
  date: { type: Date, required: true },
  timeSlot: { type: String, required: true },
  guestCount: { type: Number, required: true },
  specialRequest: { type: String, default: "" },
  status: { type: String, enum: ["pending", "confirmed", "cancelled", "completed"], default: "pending" },
  cancelledAt: { type: Date, default: null },
  cancelReason: { type: String, default: null },
}, { timestamps: true });

export default mongoose.model("Booking", bookingSchema);
