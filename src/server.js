const app = require('./app');
const logger = require('./logger');

const PORT = Number(process.env.APP_PORT || process.env.PORT || 3000);

let server;

async function start() {
  if (process.env.DB_HOST) {
    await require('./pgStore').init();
  }
  server = app.listen(PORT, () => {
    logger.info(`NuTech Digital E-Commerce server listening on port ${PORT}`, {
      port: PORT,
      environment: process.env.DEPLOY_ENV || 'development',
    });
  });
}

start().catch((err) => {
  logger.error('Failed to start server', { error: err.message });
  process.exit(1);
});

function shutdown(signal) {
  logger.info(`Received ${signal}, shutting down gracefully`);
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
