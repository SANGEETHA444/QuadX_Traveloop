const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reporterName: { type: String, required: true },
  type: {
    type: String,
    enum: ['Fake Guide', 'Fraud Booking', 'Inappropriate Content', 'Overcharging', 'Safety Issue', 'Spam', 'Other'],
    required: true
  },
  target: { type: String, required: true },
  description: { type: String, required: true },
  status: { type: String, enum: ['pending', 'resolved', 'dismissed'], default: 'pending' },
}, { timestamps: true });

module.exports = mongoose.model('Report', reportSchema);
