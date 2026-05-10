const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Hotel = require('../models/Hotel');
const { protect, authorize } = require('../middleware/auth');

// Traveler creates a booking
router.post('/', protect, async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.body.hotel);
    if (!hotel) return res.status(404).json({ message: 'Hotel not found' });
    const booking = await Booking.create({ ...req.body, traveler: req.user._id });
    const populated = await booking.populate('hotel', 'name city images pricePerNight');
    res.status(201).json(populated);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Traveler gets their own bookings
router.get('/my-bookings', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ traveler: req.user._id })
      .populate('hotel', 'name city images pricePerNight location')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Hotel owner gets bookings for their hotels
router.get('/owner-bookings', protect, authorize('hotel_owner', 'admin'), async (req, res) => {
  try {
    const hotels = await Hotel.find({ owner: req.user._id }).select('_id');
    const hotelIds = hotels.map(h => h._id);
    const bookings = await Booking.find({ hotel: { $in: hotelIds } })
      .populate('hotel', 'name city')
      .populate('traveler', 'name email')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Hotel owner updates booking status
router.put('/:id/status', protect, authorize('hotel_owner', 'admin'), async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true })
      .populate('hotel', 'name city')
      .populate('traveler', 'name email');
    res.json(booking);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
