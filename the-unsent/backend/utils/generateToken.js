const jwt = require('jsonwebtoken');

// Signs a JWT and stores it in an HTTP-only cookie (not readable by page JavaScript)
module.exports = function generateToken(res, userId) {
  if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET is not set');
  }
  const jwtSecret = process.env.JWT_SECRET || 'development-only-change-me';
  const token = jwt.sign({ id: userId }, jwtSecret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
  res.cookie('jwt', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  return token;
};
