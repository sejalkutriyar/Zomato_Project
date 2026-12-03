const config = require('./src/config/env');
const { connectDB, disconnectDB } = require('./src/config/db');
const { seedDemoUsers } = require('./src/scripts/seedData');
const app = require('./src/app');

let server;

async function start() {
  await connectDB(config.mongoUri);

  if (config.autoSeed) {
    await seedDemoUsers({ quiet: true });
  }

  server = app.listen(config.port, '0.0.0.0', () => {
    console.log(`API listening on http://0.0.0.0:${config.port} (${config.nodeEnv})`);
  });
}

async function shutdown(signal) {
  console.log(`\n${signal} received, shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  } else {
    await disconnectDB();
    process.exit(0);
  }
}

['SIGINT', 'SIGTERM'].forEach((signal) => {
  process.on(signal, () => shutdown(signal));
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
  process.exit(1);
});

start().catch((error) => {
  console.error('Failed to start API:', error.message);
  process.exit(1);
});
