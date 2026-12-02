const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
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

const GOOGLE_TOKENINFO_URL = 'https://oauth2.googleapis.com/tokeninfo';

async function verifyGoogleAccessToken(accessToken) {
  let response;
  try {
    response = await fetch(
      `${GOOGLE_TOKENINFO_URL}?access_token=${encodeURIComponent(accessToken)}`,
      { signal: AbortSignal.timeout(8000) }
    );
  } catch {
    throw new ApiError(502, 'Could not reach Google to verify the sign-in. Please try again.');
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload || payload.error) {
    throw ApiError.unauthorized('Google sign-in could not be verified. Please try again.');
  }

  if (payload.aud !== config.googleClientId) {
    throw ApiError.unauthorized('This Google sign-in was not issued for this application.');
  }
  if (!(payload.email_verified === 'true' || payload.email_verified === true)) {
    throw ApiError.forbidden('Your Google email is not verified.');
  }

  return payload;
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

const googleLogin = asyncHandler(async (req, res) => {
  if (!config.googleClientId) {
    throw new ApiError(503, 'Google sign-in is not configured on the server.');
  }

  const accessToken = requireString(req.body?.accessToken, 'Google access token', {
    min: 20,
    max: 4096,
  });
  const profile = await verifyGoogleAccessToken(accessToken);
  const email = String(profile.email || '').toLowerCase();

  const user = await User.findOne({ email });
  if (!user || !user.isActive) {
    throw ApiError.forbidden(
      'No console account is linked to this Google email. Ask a manager to link it.'
    );
  }

  user.lastLoginAt = new Date();
  await user.save();

  res.json({
    token: signToken(user),
    user: user.toPublicJSON(),
  });
});

const USERNAME_PATTERN = /^[a-z0-9._-]+$/;

const register = asyncHandler(async (req, res) => {
  if (req.body?.role && req.body.role !== 'partner') {
    throw ApiError.forbidden(
      'Only rider accounts can be created here. Manager accounts are provisioned by ops.'
    );
  }

  const name = requireString(req.body?.name, 'Full name', { min: 2, max: 60 });
  const username = requireString(req.body?.username, 'Username', { min: 3, max: 30 }).toLowerCase();
  const password = requireString(req.body?.password, 'Password', { min: 8, max: 128 });

  if (!USERNAME_PATTERN.test(username)) {
    throw ApiError.badRequest(
      'Username may only contain letters, numbers, dots, underscores and hyphens'
    );
  }

  if (await User.exists({ username })) {
    throw ApiError.conflict('That username is already taken. Try another one.');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const lastRider = await User.findOne({ role: 'partner', partnerId: { $ne: null } })
      .sort({ partnerId: -1 })
      .select('partnerId')
      .lean();
    const partnerId = (lastRider?.partnerId || 0) + 1;

    if (partnerId > 9999) {
      throw ApiError.conflict('The rider roster is full. Ask ops to free up a slot.');
    }

    try {
      const user = await User.create({
        username,
        name,
        role: 'partner',
        partnerId,
        passwordHash,
        lastLoginAt: new Date(),
      });

      return res.status(201).json({
        token: signToken(user),
        user: user.toPublicJSON(),
      });
    } catch (error) {
      if (error.code !== 11000) throw error;
      if (await User.exists({ username })) {
        throw ApiError.conflict('That username is already taken. Try another one.');
      }
      // Partner ID was claimed concurrently — recompute the next free slot.
    }
  }

  throw ApiError.conflict('Could not reserve a rider slot. Please try again.');
});

const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user.toPublicJSON() });
});

module.exports = { login, googleLogin, register, me };
