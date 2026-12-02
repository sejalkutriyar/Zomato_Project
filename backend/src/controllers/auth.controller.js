const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../config/env');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { requireString } = require('../utils/validate');

function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      username: user.username,
      role: user.role,
      partnerId: user.partnerId,
    },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
}

const login = asyncHandler(async (req, res) => {
  const username = requireString(req.body?.username, 'Username', { min: 3, max: 30 }).toLowerCase();
  const password = requireString(req.body?.password, 'Password', { min: 1, max: 128 });

  const user = await User.findOne({ username }).select('+passwordHash');
  const passwordMatches = user ? await user.verifyPassword(password) : false;

  if (!user || !passwordMatches || !user.isActive) {
    throw ApiError.unauthorized('Invalid username or password');
  }

  user.lastLoginAt = new Date();
  await user.save();

  res.json({
    token: signToken(user),
    user: user.toPublicJSON(),
  });
});

const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user.toPublicJSON() });
});

module.exports = { login, me };
