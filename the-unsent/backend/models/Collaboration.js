const mongoose = require('mongoose');

const collaborationSchema = new mongoose.Schema({
  idea: { type: mongoose.Schema.Types.ObjectId, ref: 'Idea', required: true },
  requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true, maxlength: 1000 },
  status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
});

// A user can only have one request per idea
collaborationSchema.index({ idea: 1, requester: 1 }, { unique: true });

module.exports = mongoose.model('Collaboration', collaborationSchema);
