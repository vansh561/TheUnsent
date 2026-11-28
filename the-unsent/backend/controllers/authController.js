const User = require('../models/User');
const generateToken = require('../utils/generateToken');

const publicUser = (u) => ({ _id: u._id, name: u.name, email: u.email, role: u.role, skills: u.skills, bio: u.bio });

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, skills, role } = req.body;
    if (await User.findOne({ email })) { res.status(400); throw new Error('An account with this email already exists'); }
    const user = await User.create({ name, email, password, role, skills: Array.isArray(skills) ? skills : [] });
    generateToken(res, user._id);
    res.status(201).json(publicUser(user));
  } catch (err) { next(err); }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email }).select('+password');
    // Same message for both failures so attackers can't discover which emails exist
    if (!user || !(await user.matchPassword(req.body.password))) { res.status(401); throw new Error('Invalid email or password'); }
    generateToken(res, user._id);
    res.json(publicUser(user));
  } catch (err) { next(err); }
};

// POST /api/auth/logout
exports.logout = (req, res) => {
  res.cookie('jwt', '', { httpOnly: true, expires: new Date(0) });
  res.json({ message: 'Logged out' });
};

// GET /api/auth/me
exports.me = (req, res) => res.json(publicUser(req.user));
