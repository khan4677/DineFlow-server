// reviewController — add handler functions here
import Review from "../models/Review.js";
import MenuItem from "../models/MenuItem.js";

// POST /api/reviews — customer
export const createReview = async (req, res) => {
  try {
    const { menuItem, rating, comment } = req.body;

    const existing = await Review.findOne({ user: req.user.id, menuItem });
    if (existing)
      return res.status(400).json({ success: false, message: "You have already reviewed this item" });

    const review = await Review.create({ user: req.user.id, menuItem, rating, comment });

    // Recalculate average rating on the menu item
    const allReviews = await Review.find({ menuItem, isApproved: true });
    const average = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
    await MenuItem.findByIdAndUpdate(menuItem, {
      "ratings.average": Math.round(average * 10) / 10,
      "ratings.count": allReviews.length,
    });

    const populated = await review.populate("user", "name photoURL");
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/reviews/menu/:menuItemId — public
export const getReviewsByItem = async (req, res) => {
  try {
    const reviews = await Review.find({
      menuItem: req.params.menuItemId,
      isApproved: true,
    })
      .populate("user", "name photoURL")
      .sort({ createdAt: -1 });
    res.json({ success: true, data: reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/reviews/:id — admin
export const deleteReview = async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review)
      return res.status(404).json({ success: false, message: "Review not found" });

    // Recalculate rating after deletion
    const allReviews = await Review.find({ menuItem: review.menuItem, isApproved: true });
    const average = allReviews.length
      ? allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length
      : 0;
    await MenuItem.findByIdAndUpdate(review.menuItem, {
      "ratings.average": Math.round(average * 10) / 10,
      "ratings.count": allReviews.length,
    });

    res.json({ success: true, message: "Review deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
