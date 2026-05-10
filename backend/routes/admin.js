const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Trip = require('../models/Trip');
const Guide = require('../models/Guide');
const Hotel = require('../models/Hotel');
const Report = require('../models/Report');
const { protect, authorize } = require('../middleware/auth');

router.get('/stats', protect, authorize('admin'), async (req, res) => {
  try {
    const [users, trips, guides, hotels] = await Promise.all([
      User.countDocuments(),
      Trip.countDocuments(),
      Guide.countDocuments(),
      Hotel.countDocuments()
    ]);
    const roleStats = await User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]);
    res.json({ users, trips, guides, hotels, roleStats });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/users', protect, authorize('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort('-createdAt');
    res.json(users);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.put('/users/:id/toggle', protect, authorize('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    user.isActive = !user.isActive;
    await user.save();
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/guides/pending', protect, authorize('admin'), async (req, res) => {
  try {
    const guides = await Guide.find({ isApproved: false }).populate('user', 'name email avatar');
    res.json(guides);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/guides/all', protect, authorize('admin'), async (req, res) => {
  try {
    const guides = await Guide.find().populate('user', 'name email avatar').sort('-createdAt');
    res.json(guides);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.put('/guides/:id/approve', protect, authorize('admin'), async (req, res) => {
  try {
    const guide = await Guide.findByIdAndUpdate(req.params.id, { isApproved: true, status: 'approved' }, { new: true }).populate('user', 'name email');
    res.json(guide);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.put('/guides/:id/reject', protect, authorize('admin'), async (req, res) => {
  try {
    const guide = await Guide.findByIdAndUpdate(req.params.id, { isApproved: false, status: 'rejected' }, { new: true }).populate('user', 'name email');
    res.json(guide);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/hotels', protect, authorize('admin'), async (req, res) => {
  try {
    const hotels = await Hotel.find().populate('owner', 'name email').sort('-createdAt');
    res.json(hotels);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.put('/hotels/:id/toggle', protect, authorize('admin'), async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id);
    hotel.isAvailable = !hotel.isAvailable;
    await hotel.save();
    res.json(hotel);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.delete('/hotels/:id', protect, authorize('admin'), async (req, res) => {
  try {
    await Hotel.findByIdAndDelete(req.params.id);
    res.json({ message: 'Hotel deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Delete all seeded/demo hotels (those with no real bookings)
router.delete('/hotels-clear-seeded', protect, authorize('admin'), async (req, res) => {
  try {
    const names = ['Green Valley Resort', 'Beachside Haven', 'Heritage Palace Hotel'];
    const result = await Hotel.deleteMany({ name: { $in: names } });
    res.json({ message: `Deleted ${result.deletedCount} seeded hotels` });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// ── Reports ──
// Any logged-in traveler can file a report
router.post('/reports', protect, async (req, res) => {
  try {
    const report = await Report.create({
      ...req.body,
      reportedBy: req.user._id,
      reporterName: req.user.name,
    });
    res.status(201).json(report);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/reports', protect, authorize('admin'), async (req, res) => {
  try {
    const reports = await Report.find()
      .populate('reportedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.put('/reports/:id/resolve', protect, authorize('admin'), async (req, res) => {
  try {
    const report = await Report.findByIdAndUpdate(req.params.id, { status: 'resolved' }, { new: true });
    res.json(report);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.put('/reports/:id/dismiss', protect, authorize('admin'), async (req, res) => {
  try {
    const report = await Report.findByIdAndUpdate(req.params.id, { status: 'dismissed' }, { new: true });
    res.json(report);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
