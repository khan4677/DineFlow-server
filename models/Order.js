import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  orderNumber: { type: String, required: true, unique: true },
  items: [{
    menuItem: { type: mongoose.Schema.Types.ObjectId, ref: "MenuItem" },
    name: String,
    price: Number,
    quantity: Number,
    subtotal: Number,
  }],
  orderType: { type: String, enum: ["delivery", "pickup"], required: true },
  deliveryAddress: { type: String, default: null },
  totalAmount: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  finalAmount: { type: Number, required: true },
  paymentMethod: { type: String, enum: ["cash", "card", "bkash", "nagad"], required: true },
  paymentStatus: { type: String, enum: ["unpaid", "paid", "refunded"], default: "unpaid" },
  status: { type: String, enum: ["pending", "confirmed", "preparing", "ready", "out_for_delivery", "delivered", "cancelled"], default: "pending" },
  estimatedTime: { type: Number, default: null },
  note: { type: String, default: "" },
}, { timestamps: true });

export default mongoose.model("Order", orderSchema);
