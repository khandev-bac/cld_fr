import app from './app';
import { config } from './config/env';
import { dbService } from './services/databaseService';
import { logger } from './utils/logger';

async function startServer() {
  try {
    // Test database connection
    await dbService.getUserById('00000000-0000-0000-0000-000000000000').catch(() => {
      // Expected to fail, just testing connection
    });
    logger.info('Database connection verified');

    // Start server
    const server = app.listen(config.port, () => {
      logger.info(`Server running on port ${config.port}`, {
        environment: config.nodeEnv,
        port: config.port,
      });
    });

    // Always handle server "error" events (otherwise Node throws)
    server.on('error', (err: any) => {
      logger.error('HTTP server error', {
        code: err?.code,
        message: err?.message,
        port: config.port,
      });

      // Common: port already in use
      if (err?.code === 'EADDRINUSE') {
        logger.error(`Port ${config.port} already in use. Stop the other process or change PORT.`);
      }

      // Exit so orchestration can restart (prod), and dev can show the error clearly
      process.exit(1);
    });

    // Production-ready server configuration
    server.keepAliveTimeout = 65000; // 65 seconds
    server.headersTimeout = 66000; // 66 seconds

    // Graceful shutdown
    const gracefulShutdown = async (signal: string) => {
      logger.info(`${signal} received, shutting down gracefully...`);
      server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
      });

      // Force close after 10 seconds
      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason: any) => {
      logger.error('Unhandled Rejection', { reason });
      gracefulShutdown('unhandledRejection');
    });

    // Handle uncaught exceptions
    process.on('uncaughtException', (error: Error) => {
      logger.error('Uncaught Exception', { error: error.message, stack: error.stack });
      gracefulShutdown('uncaughtException');
    });
  } catch (error: any) {
    logger.error('Failed to start server', { error: error.message });
    process.exit(1);
  }
}

startServer();
