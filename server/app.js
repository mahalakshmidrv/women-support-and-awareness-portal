const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const authRoutes = require('./routes/authRoutes');
const resourceRoutes = require('./routes/resourceRoutes');
const { errorHandler, notFoundHandler } = require('./middleware/errorMiddleware');

const app = express();

// Trust first reverse proxy (required on Render for accurate client protocol/IP)
app.set('trust proxy', 1);
app.disable('x-powered-by');

function normalizeOrigin(origin) {
  return origin.trim().replace(/\/+$/, '');
}

// Parse comma-separated allowed frontend origins from environment and include
// the deployed Render frontend and local Vite dev origin by default.
const defaultAllowedOrigins = [
  'http://localhost:5173',
  'https://women-support-portal-frontend.onrender.com',
  'https://women-support-and-awareness-portal-1.onrender.com',
];

const envAllowedOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

const allowedOrigins = Array.from(new Set([...defaultAllowedOrigins, ...envAllowedOrigins]));

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests without Origin header (server-to-server, Render health checks, Postman)
      if (!origin) {
        return callback(null, true);
      }
      const cleanOrigin = normalizeOrigin(origin);
      if (allowedOrigins.includes(cleanOrigin)) {
        return callback(null, true);
      }
      const corsError = new Error('Origin not allowed by CORS policy.');
      corsError.statusCode = 403;
      return callback(corsError);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    optionsSuccessStatus: 204,
  })
);

app.use(express.json({ limit: '100kb' }));

// Health check endpoint (used by Render to verify service readiness)
app.get('/api/health', (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(200).json({
    success: true,
    message: 'Women Support and Awareness Portal API is running.',
    database: dbReady ? 'connected' : 'disconnected',
  });
});

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/resources', resourceRoutes);

// 404 and centralized error handling
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
