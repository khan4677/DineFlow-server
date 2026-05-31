// categoryController — add handler functions here
import Category from "../models/Category.js";

// GET /api/categories
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ displayOrder: 1 });
    res.json({ success: true, data: categories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/categories — admin
export const createCategory = async (req, res) => {
  try {
    const { name, imageURL, displayOrder } = req.body;
    const slug = name.toLowerCase().replace(/\s+/g, "-");
    const category = await Category.create({ name, slug, imageURL, displayOrder });
    res.status(201).json({ success: true, data: category });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/categories/:id — admin
export const updateCategory = async (req, res) => {
  try {
    const { name, imageURL, displayOrder } = req.body;
    const slug = name?.toLowerCase().replace(/\s+/g, "-");
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { name, slug, imageURL, displayOrder },
      { new: true }
    );
    res.json({ success: true, data: category });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/categories/:id — admin (soft delete)
export const deleteCategory = async (req, res) => {
  try {
    await Category.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: "Category deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
