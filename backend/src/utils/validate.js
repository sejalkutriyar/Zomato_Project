const crypto = require('crypto');
const ApiError = require('./ApiError');

function requireString(value, field, { min = 1, max = 200 } = {}) {
  if (typeof value !== 'string') {
    throw ApiError.badRequest(`${field} is required`);
  }
  const trimmed = value.trim();
  if (trimmed.length < min) {
    throw ApiError.badRequest(`${field} must be at least ${min} characters`);
  }
  if (trimmed.length > max) {
    throw ApiError.badRequest(`${field} must be at most ${max} characters`);
  }
  return trimmed;
}

function optionalString(value, field, { max = 200 } = {}) {
  if (value === undefined || value === null || value === '') return undefined;
  return requireString(value, field, { min: 1, max });
}

function parseInteger(value, field, { min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
  const number = Number(value);
  if (!Number.isInteger(number)) {
    throw ApiError.badRequest(`${field} must be a whole number`);
  }
  if (number < min || number > max) {
    throw ApiError.badRequest(`${field} must be between ${min} and ${max}`);
  }
  return number;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function generateOrderId() {
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  const stamp = Date.now().toString(36).slice(-4).toUpperCase();
  return `ZM-${stamp}${suffix}`;
}

module.exports = { requireString, optionalString, parseInteger, escapeRegex, generateOrderId };
