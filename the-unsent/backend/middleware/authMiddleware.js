const jwt = require('jsonwebtoken');
const User = require('../models/User');

const readToken = (req) =>
  req.cookies?.jwt ||
  (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.split(' ')[1] : null);

// Requires a logged-in user
exports.protect = async (req, res, next) => {
  try {
    const token = readToken(req);
    if (!token) { res.status(401); throw new Error('Not authorised, please log in'); }
    if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET is not set');
    }
    const jwtSecret = process.env.JWT_SECRET || 'development-only-change-me';
    const decoded = jwt.verify(token, jwtSecret);
    req.user = await User.findById(decoded.id);
    if (!req.user) { res.status(401); throw new Error('User no longer exists'); }
    next();
  } catch (err) {
    res.status(401);
    next(err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError' ? new Error('Session expired, please log in') : err);
  }
};

// Attaches req.user if logged in, but allows anonymous visitors too
exports.optionalAuth = async (req, res, next) => {
  try {
    const token = readToken(req);
    if (token) {
      if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
        throw new Error('JWT_SECRET is not set');
      }
      const jwtSecret = process.env.JWT_SECRET || 'development-only-change-me';
      const decoded = jwt.verify(token, jwtSecret);
      req.user = await User.findById(decoded.id);
    }
  } catch (_) { /* invalid token: treat as anonymous */ }
  next();
};
