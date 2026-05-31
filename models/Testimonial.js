import mongoose from "mongoose";

const testimonialSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  name: { type: String, required: true },
  designation: { type: String, default: "" },
  photoURL: { type: String, default: null },
  message: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  isApproved: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model("Testimonial", testimonialSchema);
