import mongoose from "mongoose";

const tableSchema = new mongoose.Schema({
  tableNumber: { type: Number, required: true, unique: true },
  capacity: { type: Number, required: true },
  location: { type: String, enum: ["indoor", "outdoor", "rooftop", "private"], default: "indoor" },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.model("Table", tableSchema);
