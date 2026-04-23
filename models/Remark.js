const mongoose = require('mongoose');

const remarkSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true },
  givenBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  givenByName: { type: String, required: true },
  isRead: { type: Boolean, default: false },
  type: { type: String, enum: ['feedback', 'approval', 'rejection', 'general'], default: 'general' },
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Remark', remarkSchema);
