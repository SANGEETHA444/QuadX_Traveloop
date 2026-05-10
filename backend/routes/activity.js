const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Trip = require('../models/Trip');
const Booking = require('../models/Booking');
const GuideBooking = require('../models/GuideBooking');
const Report = require('../models/Report');
const Guide = require('../models/Guide');

router.get('/', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const role = req.user.role;
    const activities = [];

    if (role === 'traveler') {
      const [trips, hotelBookings, guideBookings, reports] = await Promise.all([
        Trip.find({ user: userId }).sort('-createdAt').limit(20),
        Booking.find({ traveler: userId }).populate('hotel', 'name city').sort('-createdAt').limit(20),
        GuideBooking.find({ traveler: userId })
          .populate({ path: 'guide', populate: { path: 'user', select: 'name' } })
          .sort('-createdAt').limit(20),
        Report.find({ reportedBy: userId }).sort('-createdAt').limit(10),
      ]);

      trips.forEach(t => activities.push({
        type: 'trip', icon: 'map', label: `Created trip "${t.title}"`,
        status: t.status, date: t.createdAt, link: `/trips/${t._id}`,
      }));
      hotelBookings.forEach(b => activities.push({
        type: 'hotel_booking', icon: 'hotel', label: `Booked ${b.hotel?.name || 'a hotel'} in ${b.hotel?.city || ''}`,
        status: b.status, date: b.createdAt, amount: b.amount,
      }));
      guideBookings.forEach(b => activities.push({
        type: 'guide_booking', icon: 'guide', label: `Booked guide ${b.guide?.user?.name || 'a guide'}`,
        status: b.status, date: b.createdAt, amount: b.amount, bookingId: b._id,
      }));
      reports.forEach(r => activities.push({
        type: 'report', icon: 'flag', label: `Raised report: ${r.type} — ${r.target}`,
        status: r.status, date: r.createdAt,
      }));
    }

    if (role === 'guide') {
      const guide = await Guide.findOne({ user: userId });
      if (guide) {
        const bookings = await GuideBooking.find({ guide: guide._id })
          .populate('traveler', 'name').sort('-createdAt').limit(20);
        bookings.forEach(b => activities.push({
          type: 'guide_booking', icon: 'guide', label: `Booking from ${b.travelerName || b.traveler?.name}`,
          status: b.status, date: b.createdAt, amount: b.amount, bookingId: b._id,
        }));
      }
    }

    if (role === 'hotel_owner') {
      const Hotel = require('../models/Hotel');
      const hotels = await Hotel.find({ owner: userId }).select('_id name');
      const hotelIds = hotels.map(h => h._id);
      const bookings = await Booking.find({ hotel: { $in: hotelIds } })
        .populate('hotel', 'name city').sort('-createdAt').limit(20);
      hotels.forEach(h => activities.push({
        type: 'hotel', icon: 'hotel', label: `Listed hotel "${h.name}"`,
        status: 'active', date: h.createdAt,
      }));
      bookings.forEach(b => activities.push({
        type: 'hotel_booking', icon: 'hotel', label: `Booking received for ${b.hotel?.name} from ${b.guestName}`,
        status: b.status, date: b.createdAt, amount: b.amount,
      }));
    }

    activities.sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json(activities.slice(0, 50));
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
