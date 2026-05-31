import mongoose from "mongoose";

const inventoryLogSchema = new mongoose.Schema({
  inventory: { type: mongoose.Schema.Types.ObjectId, ref: "Inventory", required: true },
  type: { type: String, enum: ["restock", "deduction", "adjustment"], required: true },
  quantity: { type: Number, required: true },
  note: { type: String, default: "" },
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

export default mongoose.model("InventoryLog", inventoryLogSchema);
