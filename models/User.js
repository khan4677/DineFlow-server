import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  photoURL: { type: String, default: null },
  role: { type: String, enum: ["customer", "admin", "staff"], default: "customer" },
  phone: { type: String, default: null },
  address: { type: String, default: null },
  isActive: { type: Boolean, default: true },
  authProvider: { type: String, enum: ["local", "google", "firebase"], default: "local" },
}, { timestamps: true });

export default mongoose.model("User", userSchema);
