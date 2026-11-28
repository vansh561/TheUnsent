const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 8, select: false },
  skills: [{ type: String, trim: true }],
  role: { type: String, trim: true, default: '' }, // professional role, e.g. "UI/UX Designer"
  bio: { type: String, maxlength: 600, default: '' },
  experience: { type: String, maxlength: 600, default: '' },
  interests: [{ type: String, trim: true }],
  preferredRoles: [{ type: String, trim: true }],
  portfolio: [{ type: String, trim: true }],
  profileImage: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model('User', userSchema);
