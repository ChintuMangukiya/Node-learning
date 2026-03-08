const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');

const { globalLimiter } = require('./middlewares/rateLimiter.middleware');
const { errorMiddleware } = require('./middlewares/error.middleware');
const logger = require('./config/logger');

// Routes
const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/user/user.routes');

const app = express();

// ─── Security Middlewares ─────────────────────────────────────────────────────
app.use(helmet());         // Sets security HTTP headers
app.use(cors());           // Enable CORS
app.use(compression());    // Compress responses (gzip)
app.use(globalLimiter);    // Rate limiting for all routes

// ─── Body Parsers ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10kb' }));             // Parse JSON body (limit size)
app.use(express.urlencoded({ extended: true }));       // Parse URL-encoded body

// ─── Request Logger ───────────────────────────────────────────────────────────
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/v1/auth',  authRoutes);
app.use('/api/v1/users', userRoutes);

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.url} not found`,
  });
});

// ─── Global Error Handler (MUST be last) ─────────────────────────────────────
app.use(errorMiddleware);

module.exports = app;