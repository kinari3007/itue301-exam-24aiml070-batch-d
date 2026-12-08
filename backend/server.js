// server.js
// Entry point for the SwiftParcel Express backend.
// Start with: node server.js
//
// Middleware order (must not be changed):
//   1. requestLogger  – logs every request
//   2. express.json() – parses JSON bodies
//   3. cors           – allows the Vite dev server to call this API
//   4. API routers    – /api/v1/auth, /api/v1/hubs, /api/v1/parcels
//   5. 404 handler    – catches unknown routes
//   6. globalError    – catches any error thrown or passed via next(err)

require('dotenv').config(); // load .env before anything else

const express                    = require('express');
const cors                       = require('cors');
const requestLogger              = require('./middleware/requestLogger');
const { notFound, globalError }  = require('./middleware/errorHandler');
const authRoutes                 = require('./routes/authRoutes');
const hubRoutes                  = require('./routes/hubRoutes');
const parcelRoutes               = require('./routes/parcelRoutes');
const { seedAgent }              = require('./controllers/authController');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── 1. Request logger ─────────────────────────────────────────────────────────
app.use(requestLogger);

// ── 2. JSON body parser ───────────────────────────────────────────────────────
app.use(express.json());

// ── 3. CORS ───────────────────────────────────────────────────────────────────
// Allow requests from the Vite development server.
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:4173'],
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ── 4. API routers ────────────────────────────────────────────────────────────
app.use('/api/v1/auth',    authRoutes);
app.use('/api/v1/hubs',    hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// ── Health check (optional, useful for quick server tests) ────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'SwiftParcel API is running.' });
});

// ── 5. 404 handler ────────────────────────────────────────────────────────────
app.use(notFound);

// ── 6. Global error handler ───────────────────────────────────────────────────
app.use(globalError);

// ── Start server ──────────────────────────────────────────────────────────────
async function start() {
  // Seed the default agent account before accepting connections
  await seedAgent();

  app.listen(PORT, () => {
    console.log(`SwiftParcel API running on http://localhost:${PORT}`);
    console.log('Press Ctrl+C to stop.\n');
  });
}

start();
