const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  rollNo: { type: String, required: true, unique: true, uppercase: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  internshipCompany: { type: String, default: '' },
  internshipDomain: { type: String, default: '' },
  internshipDuration: { type: String, default: '' },
  startDate: { type: Date },
  endDate: { type: Date },
  phone: { type: String, default: '' },
  avatar: { type: String, default: '' },
  theme: { type: String, enum: ['light', 'dark'], default: 'light' },
  resetPasswordToken: { type: String },
  resetPasswordExpire: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
