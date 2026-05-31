import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  menuItem: { type: mongoose.Schema.Types.ObjectId, ref: "MenuItem", required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, default: "" },
  isApproved: { type: Boolean, default: true },
}, { timestamps: true });

reviewSchema.index({ user: 1, menuItem: 1 }, { unique: true });

export default mongoose.model("Review", reviewSchema);
