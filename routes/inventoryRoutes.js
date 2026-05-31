import express from "express";
import {
  getInventory, getLowStock, createInventoryItem,
  updateInventoryItem, restockItem, getInventoryLogs,
} from "../controllers/inventoryController.js";
import verifyToken from "../middleware/verifyToken.js";
import verifyAdmin from "../middleware/verifyAdmin.js";

const router = express.Router();

router.get("/",            verifyToken, verifyAdmin, getInventory);
router.get("/low-stock",   verifyToken, verifyAdmin, getLowStock);
router.post("/",           verifyToken, verifyAdmin, createInventoryItem);
router.patch("/:id",       verifyToken, verifyAdmin, updateInventoryItem);
router.post("/:id/restock",verifyToken, verifyAdmin, restockItem);
router.get("/:id/logs",    verifyToken, verifyAdmin, getInventoryLogs);

export default router;
