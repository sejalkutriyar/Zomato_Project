const config = require('../config/env');
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');

async function run() {
  const [rawUsername, rawEmail] = process.argv.slice(2);
  const username = (rawUsername || '').trim().toLowerCase();
  const email = (rawEmail || '').trim().toLowerCase();

  if (!username || !email) {
    console.error('Usage: npm run link-google -- <username> <google-email>');
    process.exitCode = 1;
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error('That does not look like a valid email address.');
    process.exitCode = 1;
    return;
  }

  try {
    await connectDB(config.mongoUri);
    const user = await User.findOneAndUpdate(
      { username },
      { email },
      { new: true, runValidators: true }
    );
    if (!user) {
      console.error(`No user found with username "${username}".`);
      process.exitCode = 1;
      return;
    }
    console.log(`Linked ${user.username} (${user.role}) to ${email}. Google sign-in is now enabled for that account.`);
  } catch (error) {
    if (error?.code === 11000) {
      console.error('That email is already linked to another account.');
    } else {
      console.error('Linking failed:', error.message);
    }
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

run();
