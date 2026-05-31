import express from "express";
import { getTables, createTable, updateTable, deleteTable } from "../controllers/tableController.js";
import verifyToken from "../middleware/verifyToken.js";
import verifyAdmin from "../middleware/verifyAdmin.js";

const router = express.Router();

router.get("/", verifyToken, verifyAdmin, getTables);
router.post("/", verifyToken, verifyAdmin, createTable);
router.patch("/:id", verifyToken, verifyAdmin, updateTable);
router.delete("/:id", verifyToken, verifyAdmin, deleteTable);

export default router;
