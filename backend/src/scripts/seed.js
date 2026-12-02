const config = require('../config/env');
const { connectDB, disconnectDB } = require('../config/db');
const { seedDemoUsers } = require('./seedData');

async function run() {
  try {
    await connectDB(config.mongoUri);
    await seedDemoUsers();
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

run();
