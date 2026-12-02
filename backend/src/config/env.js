const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const isProduction = process.env.NODE_ENV === 'production';
const DEV_JWT_SECRET = 'zomato-ops-dev-secret-change-me-please-123';

function parseOrigins(value) {
  if (!value || value.trim() === '*') return '*';
  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const jwtSecret = process.env.JWT_SECRET || (isProduction ? '' : DEV_JWT_SECRET);

if (!jwtSecret) {
  throw new Error('JWT_SECRET is required in production');
}

if (isProduction && jwtSecret === DEV_JWT_SECRET) {
  throw new Error('Refusing to start in production with the development JWT secret');
}

const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction,
  port: Number(process.env.PORT) || 5000,
  mongoUri: required('MONGO_URI'),
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '12h',
  corsOrigins: parseOrigins(process.env.CORS_ORIGINS),
  autoSeed: (process.env.AUTO_SEED || (isProduction ? 'false' : 'true')) === 'true',
  googleClientId: (process.env.GOOGLE_CLIENT_ID || '').trim(),
  demoManagerPassword: process.env.DEMO_MANAGER_PASSWORD || 'manager123',
  demoRiderPassword: process.env.DEMO_RIDER_PASSWORD || 'rider123',
};

module.exports = config;
