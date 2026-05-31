// inventoryController — add handler functions here
import Inventory from "../models/Inventory.js";
import InventoryLog from "../models/InventoryLog.js";

// GET /api/inventory — admin
export const getInventory = async (req, res) => {
  try {
    const items = await Inventory.find().sort({ name: 1 });
    res.json({ success: true, data: items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/inventory/low-stock — admin
export const getLowStock = async (req, res) => {
  try {
    const items = await Inventory.find({
      $expr: { $lte: ["$currentStock", "$minimumStock"] },
    }).sort({ name: 1 });
    res.json({ success: true, data: items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/inventory — admin
export const createInventoryItem = async (req, res) => {
  try {
    const item = await Inventory.create(req.body);
    res.status(201).json({ success: true, data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/inventory/:id — admin
export const updateInventoryItem = async (req, res) => {
  try {
    const item = await Inventory.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!item) return res.status(404).json({ success: false, message: "Item not found" });
    res.json({ success: true, data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/inventory/:id/restock — admin
export const restockItem = async (req, res) => {
  try {
    const { quantity, note } = req.body;
    if (!quantity || quantity <= 0)
      return res.status(400).json({ success: false, message: "Quantity must be greater than 0" });

    const item = await Inventory.findByIdAndUpdate(
      req.params.id,
      {
        $inc: { currentStock: Number(quantity) },
        lastRestockedAt: new Date(),
      },
      { new: true }
    );

    if (!item) return res.status(404).json({ success: false, message: "Item not found" });

    // Create audit log entry
    await InventoryLog.create({
      inventory: req.params.id,
      type: "restock",
      quantity: Number(quantity),
      note: note || "",
      performedBy: req.user.id,
    });

    res.json({ success: true, data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/inventory/:id/logs — admin
export const getInventoryLogs = async (req, res) => {
  try {
    const logs = await InventoryLog.find({ inventory: req.params.id })
      .populate("performedBy", "name email")
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ success: true, data: logs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
