const app = require('./app');
const logger = require('./logger');

const PORT = Number(process.env.APP_PORT || process.env.PORT || 3000);

const server = app.listen(PORT, () => {
  logger.info(`NuTech Digital E-Commerce server listening on port ${PORT}`, {
    port: PORT,
    environment: process.env.DEPLOY_ENV || 'development',
  });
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
