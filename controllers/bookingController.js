import Booking from "../models/Booking.js";
import Table from "../models/Table.js";

const TIME_SLOTS = [
  "11:00 AM - 1:00 PM",
  "1:00 PM - 3:00 PM",
  "3:00 PM - 5:00 PM",
  "5:00 PM - 7:00 PM",
  "7:00 PM - 9:00 PM",
  "9:00 PM - 11:00 PM",
];

// GET /api/bookings/available-slots — public
// returns time slots that still have at least one table free for a date + guestCount
export const getAvailableSlots = async (req, res) => {
  try {
    const { date, guestCount = 1 } = req.query;
    if (!date) return res.status(400).json({ success: false, message: "Date is required" });

    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    // Tables that fit the guest count
    const suitableTables = await Table.find({
      isActive: true,
      capacity: { $gte: Number(guestCount) },
    });

    if (!suitableTables.length) {
      return res.json({ success: true, data: [] });
    }

    const suitableIds = suitableTables.map((t) => t._id);

    // Existing confirmed/pending bookings for that day
    const existingBookings = await Booking.find({
      date: { $gte: dayStart, $lte: dayEnd },
      status: { $in: ["pending", "confirmed"] },
      table: { $in: suitableIds },
    });

    // Group booked tables by slot
    const bookedBySlot = {};
    existingBookings.forEach((b) => {
      if (!bookedBySlot[b.timeSlot]) bookedBySlot[b.timeSlot] = new Set();
      bookedBySlot[b.timeSlot].add(b.table.toString());
    });

    // A slot is available if at least one suitable table is not booked
    const availableSlots = TIME_SLOTS.filter((slot) => {
      const bookedTables = bookedBySlot[slot] || new Set();
      return suitableIds.some((id) => !bookedTables.has(id.toString()));
    });

    res.json({ success: true, data: availableSlots });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/bookings — customer
export const createBooking = async (req, res) => {
  try {
    const { guestName, guestPhone, guestEmail, date, timeSlot, guestCount, specialRequest } = req.body;

    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    // Find a free suitable table for this slot
    const suitableTables = await Table.find({
      isActive: true,
      capacity: { $gte: Number(guestCount) },
    });

    if (!suitableTables.length) {
      return res.status(400).json({ success: false, message: "No tables available for this guest count" });
    }

    const bookedTableIds = await Booking.find({
      date: { $gte: dayStart, $lte: dayEnd },
      timeSlot,
      status: { $in: ["pending", "confirmed"] },
    }).distinct("table");

    const freeTable = suitableTables.find(
      (t) => !bookedTableIds.map((id) => id.toString()).includes(t._id.toString())
    );

    if (!freeTable) {
      return res.status(400).json({ success: false, message: "No tables available for this time slot" });
    }

    const booking = await Booking.create({
      user: req.user.id,
      table: freeTable._id,
      guestName,
      guestPhone,
      guestEmail,
      date: new Date(date),
      timeSlot,
      guestCount,
      specialRequest,
    });

    res.status(201).json({ success: true, data: booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/bookings/my — customer
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate("table", "tableNumber capacity location")
      .sort({ createdAt: -1 });
    res.json({ success: true, data: bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/bookings/my/:id/cancel — customer
export const cancelMyBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.user.id });
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });
    if (booking.status === "cancelled")
      return res.status(400).json({ success: false, message: "Already cancelled" });

    booking.status = "cancelled";
    booking.cancelledAt = new Date();
    booking.cancelReason = req.body.reason || "Cancelled by customer";
    await booking.save();

    res.json({ success: true, data: booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/bookings — admin
export const getAllBookings = async (req, res) => {
  try {
    const { status, date, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (date) {
      const dayStart = new Date(date);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(date);
      dayEnd.setHours(23, 59, 59, 999);
      filter.date = { $gte: dayStart, $lte: dayEnd };
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Booking.countDocuments(filter);
    const bookings = await Booking.find(filter)
      .populate("user", "name email")
      .populate("table", "tableNumber capacity location")
      .sort({ date: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({ success: true, data: bookings, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/bookings/:id/status — admin
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status, ...(status === "cancelled" ? { cancelledAt: new Date() } : {}) },
      { new: true }
    );
    res.json({ success: true, data: booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/bookings/stats — admin (bookings per day last 7 days)
export const getBookingStats = async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const byDay = await Booking.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const total = await Booking.countDocuments();
    const pending = await Booking.countDocuments({ status: "pending" });

    res.json({ success: true, data: { byDay, total, pending } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
