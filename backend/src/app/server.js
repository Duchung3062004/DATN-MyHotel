import App from './app.js';
import { sequelize } from '../config/database.js';
import path from 'path';
import { fileURLToPath } from 'url';

class Server {
  constructor() {
    this.app = new App();
    this.port = process.env.PORT || 6863;
  }

  async start() {
    try {
      // Initialize app
      const expressApp = await this.app.initialize();

      // Sync database models
      if (process.env.NODE_ENV === 'development') {
        await sequelize.sync({ alter: false });
        console.log('✅ Database models synchronized');
      }

      // Start server
      this.server = expressApp.listen(this.port, () => {
        console.log(`🚀 Server running on port ${this.port}`);
        console.log(`📱 Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`🌐 API URL: http://localhost:${this.port}`);
        console.log(`📚 Health Check: http://localhost:${this.port}/health`);
      });

      // Graceful shutdown
      this.setupGracefulShutdown();

    } catch (error) {
      console.error('❌ Server startup failed:', error);
      process.exit(1);
    }
  }

  setupGracefulShutdown() {
    const shutdown = async (signal) => {
      console.log(`\n🛑 Received ${signal}. Starting graceful shutdown...`);

      try {
        // Close HTTP server
        if (this.server) {
          this.server.close(() => {
            console.log('✅ HTTP server closed');
          });
        }

        // Close database connection
        await sequelize.close();
        console.log('✅ Database connection closed');

        console.log('✅ Graceful shutdown completed');
        process.exit(0);
      } catch (error) {
        console.error('❌ Error during shutdown:', error);
        process.exit(1);
      }
    };

    // Handle different termination signals
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGUSR2', () => shutdown('SIGUSR2')); // For nodemon

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      console.error('❌ Uncaught Exception:', error);
      shutdown('uncaughtException');
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
      shutdown('unhandledRejection');
    });
  }
}

// Start server if this file is run directly
const currentFile = path.resolve(fileURLToPath(import.meta.url));
const entryFile = path.resolve(process.argv[1] || '');

if (currentFile === entryFile) {
  const server = new Server();
  server.start();
}

export default Server;
