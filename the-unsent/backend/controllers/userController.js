const User = require('../models/User');
const Idea = require('../models/Idea');
const { scoreUser } = require('../utils/skillMatch');

const FIELDS = ['name', 'skills', 'role', 'bio', 'experience', 'interests', 'preferredRoles', 'portfolio', 'profileImage'];

// GET /api/users/profile
exports.getProfile = (req, res) => res.json(req.user);

// PUT /api/users/profile
exports.updateProfile = async (req, res, next) => {
  try {
    FIELDS.forEach((f) => { if (req.body[f] !== undefined) req.user[f] = req.body[f]; });
    res.json(await req.user.save());
  } catch (err) { next(err); }
};

// GET /api/users/:id  (public profile, email hidden)
exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-email');
    if (!user) { res.status(404); throw new Error('User not found'); }
    res.json(user);
  } catch (err) { next(err); }
};

// GET /api/users/matches/:ideaId  (Skill Match, idea owner only)
exports.getMatches = async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.ideaId);
    if (!idea) { res.status(404); throw new Error('Idea not found'); }
    if (!idea.owner.equals(req.user._id)) { res.status(403); throw new Error('Only the idea owner can see matches'); }
    const users = await User.find({ _id: { $ne: req.user._id } }).select('name role skills bio interests portfolio preferredRoles');
    const matches = users.map((u) => ({ user: u, ...scoreUser(idea, u) }))
      .filter((m) => m.score > 0).sort((a, b) => b.score - a.score).slice(0, 20);
    res.json({ method: 'rule-based (skills 70, interests 20, role 10)', matches });
  } catch (err) { next(err); }
};
