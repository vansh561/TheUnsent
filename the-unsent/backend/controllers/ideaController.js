const Idea = require('../models/Idea');
const Collaboration = require('../models/Collaboration');

// Only these fields can be set by clients (blocks mass-assignment of owner, savedBy, etc.)
const EDITABLE = ['title', 'shortDescription', 'detailedDescription', 'problem', 'solution', 'category',
  'requiredSkills', 'targetAudience', 'developmentStage', 'collaborationPreferences',
  'lookingForCollaborators', 'visibility', 'status'];
const pick = (obj) => Object.fromEntries(EDITABLE.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Can this user see this idea? Works whether or not `owner` is populated.
async function canView(idea, user) {
  if (idea.visibility === 'public') return true;
  if (!user) return false;
  const ownerId = idea.owner._id || idea.owner;
  if (ownerId.equals(user._id)) return true;
  if (idea.visibility === 'restricted') {
    return !!(await Collaboration.exists({ idea: idea._id, requester: user._id, status: 'accepted' }));
  }
  return false; // private
}

// POST /api/ideas
exports.createIdea = async (req, res, next) => {
  try {
    const idea = await Idea.create({ ...pick(req.body), owner: req.user._id });
    res.status(201).json(idea);
  } catch (err) { next(err); }
};

// GET /api/ideas  (PUBLIC ideas only: private/restricted never appear here)
exports.getIdeas = async (req, res, next) => {
  try {
    const { search, category, stage, sort = 'newest' } = req.query;
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 9, 24);

    const filter = { visibility: 'public' };
    if (category) filter.category = String(category);
    if (stage) filter.developmentStage = String(stage);
    if (search) {
      const rx = new RegExp(escapeRegex(String(search)), 'i');
      filter.$or = [{ title: rx }, { shortDescription: rx }, { requiredSkills: rx }];
    }
    const sortBy = sort === 'popular' ? { savedCount: -1, createdAt: -1 } : { createdAt: -1 };

    const [ideas, total] = await Promise.all([
      Idea.find(filter).select('-savedBy -detailedDescription').sort(sortBy)
        .skip((page - 1) * limit).limit(limit).populate('owner', 'name role'),
      Idea.countDocuments(filter),
    ]);
    res.json({ ideas, page, pages: Math.ceil(total / limit), total });
  } catch (err) { next(err); }
};

// GET /api/ideas/my-ideas
exports.getMyIdeas = async (req, res, next) => {
  try {
    res.json(await Idea.find({ owner: req.user._id }).sort({ updatedAt: -1 }));
  } catch (err) { next(err); }
};

// GET /api/ideas/:id
exports.getIdea = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.id).populate('owner', 'name role bio skills');
    // 404 (not 403) for hidden ideas so their existence isn't revealed
    if (!idea || !(await canView(idea, req.user))) { res.status(404); throw new Error('Idea not found'); }
    const obj = idea.toObject();
    obj.isSaved = !!req.user && idea.savedBy.some((id) => id.equals(req.user._id));
    obj.isOwner = !!req.user && idea.owner._id.equals(req.user._id);
    delete obj.savedBy;
    res.json(obj);
  } catch (err) { next(err); }
};

// PUT /api/ideas/:id  (owner only)
exports.updateIdea = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.id);
    if (!idea) { res.status(404); throw new Error('Idea not found'); }
    if (!idea.owner.equals(req.user._id)) { res.status(403); throw new Error('You can only edit your own ideas'); }
    Object.assign(idea, pick(req.body));
    res.json(await idea.save());
  } catch (err) { next(err); }
};

// DELETE /api/ideas/:id  (owner only)
exports.deleteIdea = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.id);
    if (!idea) { res.status(404); throw new Error('Idea not found'); }
    if (!idea.owner.equals(req.user._id)) { res.status(403); throw new Error('You can only delete your own ideas'); }
    await idea.deleteOne();
    res.json({ message: 'Idea deleted' });
  } catch (err) { next(err); }
};

// POST /api/ideas/:id/save  (toggles bookmark)
exports.toggleSave = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.id);
    if (!idea || !(await canView(idea, req.user))) { res.status(404); throw new Error('Idea not found'); }
    const i = idea.savedBy.findIndex((id) => id.equals(req.user._id));
    if (i >= 0) idea.savedBy.splice(i, 1); else idea.savedBy.push(req.user._id);
    idea.savedCount = idea.savedBy.length;
    await idea.save();
    res.json({ saved: i < 0, savedCount: idea.savedCount });
  } catch (err) { next(err); }
};

// GET /api/ideas/saved  (ideas I bookmarked that I can still see)
exports.getSaved = async (req, res, next) => {
  try {
    const ideas = await Idea.find({ savedBy: req.user._id, visibility: 'public' }).select('-savedBy -detailedDescription').populate('owner', 'name role');
    res.json(ideas);
  } catch (err) { next(err); }
};

// GET /api/ideas/:id/dna  (rule-based report, same visibility rules as the idea)
exports.getDna = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.id);
    if (!idea || !(await canView(idea, req.user))) { res.status(404); throw new Error('Idea not found'); }
    res.json(require('../utils/ideaDna').generateDna(idea));
  } catch (err) { next(err); }
};
