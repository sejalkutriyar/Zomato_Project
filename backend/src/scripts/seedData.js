const bcrypt = require('bcryptjs');
const User = require('../models/User');
const config = require('../config/env');

const demoUsers = [
  {
    username: 'manager',
    name: 'Ops Manager',
    role: 'manager',
    password: config.demoManagerPassword,
  },
  {
    username: 'rider1',
    name: 'Rider 1',
    role: 'partner',
    partnerId: 1,
    password: config.demoRiderPassword,
  },
  {
    username: 'rider2',
    name: 'Rider 2',
    role: 'partner',
    partnerId: 2,
    password: config.demoRiderPassword,
  },
  {
    username: 'rider3',
    name: 'Rider 3',
    role: 'partner',
    partnerId: 3,
    password: config.demoRiderPassword,
  },
];

async function seedDemoUsers({ quiet = false } = {}) {
  const created = [];

  for (const account of demoUsers) {
    const exists = await User.findOne({ username: account.username });
    if (exists) continue;

    const passwordHash = await bcrypt.hash(account.password, 10);
    await User.create({
      username: account.username,
      name: account.name,
      role: account.role,
      partnerId: account.partnerId,
      passwordHash,
    });
    created.push(account.username);
  }

  if (!quiet) {
    console.log(
      created.length
        ? `Demo accounts created: ${created.join(', ')}`
        : 'Demo accounts already present, nothing to seed'
    );
  }

  return created;
}

module.exports = { seedDemoUsers };
