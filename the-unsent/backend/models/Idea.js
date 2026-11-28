const mongoose = require('mongoose');

const ideaSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    shortDescription: { type: String, required: true, trim: true, maxlength: 280 },
    detailedDescription: { type: String, trim: true, default: '' },
    problem: { type: String, trim: true, default: '' },
    solution: { type: String, trim: true, default: '' },
    category: {
      type: String, required: true,
      enum: ['Technology', 'Education', 'Healthcare', 'Business', 'Sustainability', 'Entertainment', 'Lifestyle', 'Other'],
    },
    requiredSkills: [{ type: String, trim: true }],
    targetAudience: { type: String, trim: true, default: '' },
    developmentStage: { type: String, enum: ['Concept', 'Research', 'Prototype', 'MVP', 'Launched'], default: 'Concept' },
    collaborationPreferences: { type: String, trim: true, default: '' },
    lookingForCollaborators: { type: Boolean, default: true },
    visibility: { type: String, enum: ['private', 'public', 'restricted'], default: 'private' },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    savedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    savedCount: { type: Number, default: 0 }, // used for "popularity" sorting
    status: { type: String, enum: ['open', 'in-progress', 'completed', 'archived'], default: 'open' },
  },
  { timestamps: true }
);

ideaSchema.index({ visibility: 1, createdAt: -1 });

module.exports = mongoose.model('Idea', ideaSchema);
