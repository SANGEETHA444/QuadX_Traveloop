const mongoose = require('mongoose');

const guideBookingSchema = new mongoose.Schema({
  guide: { type: mongoose.Schema.Types.ObjectId, ref: 'Guide', required: true },
  traveler: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  travelerName: { type: String, required: true },
  travelerEmail: { type: String, required: true },
  travelerPhone: { type: String, default: '' },
  date: { type: Date, required: true },
  duration: { type: Number, default: 1 },
  notes: { type: String, default: '' },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled', 'completed'], default: 'pending' },
}, { timestamps: true });

module.exports = mongoose.model('GuideBooking', guideBookingSchema);
