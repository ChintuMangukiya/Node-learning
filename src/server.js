require('./config/env');

const app = require('./app');
const { connectDB } = require('./config/sequelize');
const { verifyEmailConnection } = require('./config/email');
const logger = require('./config/logger');
const env = require('./config/env');

const PORT = env.PORT;

const startServer = async () => {
  // 1. Connect to Database
  await connectDB();

  // 2. Verify Email service (non-blocking — just warns if it fails)
  await verifyEmailConnection();

  // 3. Start Express server
  const server = app.listen(PORT, () => {
    logger.info(`✅ Server running on port ${PORT} in ${env.NODE_ENV} mode`);
    logger.info(`📍 Health: http://localhost:${PORT}/health`);
  });

  // Graceful shutdown
  const shutdown = (signal) => {
    logger.info(`${signal} received. Shutting down gracefully...`);
    server.close(() => {
      logger.info('Server closed. Process exiting.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT',  () => shutdown('SIGINT'));

  process.on('unhandledRejection', (err) => {
    logger.error('UNHANDLED REJECTION:', err);
    shutdown('unhandledRejection');
  });

  process.on('uncaughtException', (err) => {
    logger.error('UNCAUGHT EXCEPTION:', err);
    process.exit(1);
  });
};

startServer();