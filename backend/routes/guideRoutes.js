const express = require('express');
const router = express.Router();
const GuideBooking = require('../models/GuideBooking');
const Guide = require('../models/Guide');
const ChatMessage = require('../models/ChatMessage');
const { protect, authorize } = require('../middleware/auth');

// Traveler creates a guide booking
router.post('/bookings', protect, async (req, res) => {
  try {
    const booking = await GuideBooking.create({ ...req.body, traveler: req.user._id });
    res.status(201).json(booking);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Traveler fetches their own guide bookings
router.get('/my-guide-bookings', protect, async (req, res) => {
  try {
    const bookings = await GuideBooking.find({ traveler: req.user._id })
      .populate('guide')
      .sort({ createdAt: -1 });
    // populate guide's user info
    const populated = await GuideBooking.find({ traveler: req.user._id })
      .populate({ path: 'guide', populate: { path: 'user', select: 'name email avatar' } })
      .sort({ createdAt: -1 });
    res.json(populated);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Guide fetches their own bookings
router.get('/bookings', protect, authorize('guide'), async (req, res) => {
  try {
    const guide = await Guide.findOne({ user: req.user._id });
    if (!guide) return res.json([]);
    const bookings = await GuideBooking.find({ guide: guide._id })
      .populate('traveler', 'name email phone')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Guide updates booking status
router.put('/bookings/:id/status', protect, authorize('guide'), async (req, res) => {
  try {
    const booking = await GuideBooking.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    ).populate('traveler', 'name email phone');
    res.json(booking);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get chat messages for a booking
router.get('/bookings/:id/messages', protect, async (req, res) => {
  try {
    const messages = await ChatMessage.find({ booking: req.params.id }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Send a chat message
router.post('/bookings/:id/messages', protect, async (req, res) => {
  try {
    const msg = await ChatMessage.create({
      booking: req.params.id,
      sender: req.user._id,
      senderName: req.user.name,
      message: req.body.message,
    });
    res.status(201).json(msg);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
