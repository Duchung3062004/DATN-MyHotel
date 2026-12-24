import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import session from 'express-session';
import { randomBytes } from 'node:crypto';
import passport from 'passport';
import '../config/passport.config.js';
import routes from '../routes/index.js';
import { testConnection } from '../config/database.js';
import { clientOrigins } from '../config/client-urls.js';

class App {
  constructor() {
    this.app = express();
    this.setupMiddleware();
    this.setupRoutes();
    this.setupErrorHandling();
  }

  setupMiddleware() {
    // CORS configuration

    this.app.use(cors({
      origin: [...clientOrigins(), 'http://localhost:5174', 'http://localhost:5173', 'http://localhost:5177', 'http://localhost:3001'],
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
    }));

    // Body parsing middleware
    this.app.use(bodyParser.json({ limit: '10mb' }));
    this.app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

    // Session configuration
    this.app.use(session({
      secret: process.env.SESSION_SECRET || randomBytes(32).toString('hex'),
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
      }
    }));

    this.app.use(passport.initialize());
    this.app.use(passport.session());

    // Trust proxy for accurate IP addresses
    this.app.set('trust proxy', 1);

    // Request logging middleware
    this.app.use((req, res, next) => {
      console.log(`${new Date().toISOString()} - ${req.method} ${req.path} - IP: ${req.ip}`);
      next();
    });
  }

  setupRoutes() {
    // API routes
    this.app.use('/', routes);

    // Root endpoint
    this.app.get('/', (req, res) => {
      res.json({
        success: true,
        message: 'GreenHouse Backend API',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
      });
    });
  }

  setupErrorHandling() {
    // 404 handler
    this.app.use((req, res) => {
      res.status(404).json({
        success: false,
        message: 'Route not found',
        code: 'ROUTE_NOT_FOUND'
      });
    });

    // Global error handler
    this.app.use((error, req, res, next) => {
      console.error('Global error:', error);

      const status = error.statusCode || error.status || 500;
      res.status(status).json({
        success: false,
        message: error.message || 'Internal server error',
        ...(error.code && { code: error.code }),
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    });
  }

  async initialize() {
    try {
      // Test database connection
      await testConnection();

      console.log('✅ Application initialized successfully');
      return this.app;
    } catch (error) {
      console.error('❌ Application initialization failed:', error);
      throw error; // Throw error instead of process.exit
    }
  }
}

export default App;
