import mongoose from "mongoose";

const inventorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  unit: { type: String, required: true },
  currentStock: { type: Number, required: true },
  minimumStock: { type: Number, required: true },
  costPerUnit: { type: Number, default: 0 },
  supplier: { type: String, default: "" },
  lastRestockedAt: { type: Date, default: null },
}, { timestamps: true });

export default mongoose.model("Inventory", inventorySchema);
