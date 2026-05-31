// menuController — add handler functions here
import MenuItem from "../models/MenuItem.js";

// GET /api/menu
export const getMenuItems = async (req, res) => {
  try {
    const { category, search, sort, page = 1, limit = 12 } = req.query;

    const filter = { isAvailable: true };
    if (category) filter.category = category;
    if (search) filter.name = { $regex: search, $options: "i" };

    const sortMap = {
      "price-asc": { price: 1 },
      "price-desc": { price: -1 },
      "rating": { "ratings.average": -1 },
      "newest": { createdAt: -1 },
    };
    const sortOption = sortMap[sort] || { createdAt: -1 };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await MenuItem.countDocuments(filter);
    const items = await MenuItem.find(filter)
      .populate("category", "name slug")
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      data: items,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/menu/featured
export const getFeaturedItems = async (req, res) => {
  try {
    const items = await MenuItem.find({ isAvailable: true, isFeatured: true })
      .populate("category", "name slug")
      .limit(8);
    res.json({ success: true, data: items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/menu/:id
export const getMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id).populate("category", "name slug");
    if (!item) return res.status(404).json({ success: false, message: "Item not found" });
    res.json({ success: true, data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/menu — admin
export const createMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.create(req.body);
    res.status(201).json({ success: true, data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/menu/:id — admin
export const updateMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/menu/:id — admin (soft delete)
export const deleteMenuItem = async (req, res) => {
  try {
    await MenuItem.findByIdAndUpdate(req.params.id, { isAvailable: false });
    res.json({ success: true, message: "Item removed from menu" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
