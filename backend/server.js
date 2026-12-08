// server.js
// Entry point for the SwiftParcel Express backend.
// Start with: node server.js
//
// Startup order:
//   1. Load .env
//   2. Connect to MongoDB Atlas
//   3. Run idempotent seeds (hubs + agent)
//   4. Register middleware and routes
//   5. Start listening on PORT
//
// Middleware order (must not change):
//   requestLogger → express.json → cors → routers → 404 → globalError

require('dotenv').config();

const express                   = require('express');
const cors                      = require('cors');
const connectDB                 = require('./config/db');
const runSeeds                  = require('./data/seed');
const requestLogger             = require('./middleware/requestLogger');
const { notFound, globalError } = require('./middleware/errorHandler');
const authRoutes                = require('./routes/authRoutes');
const hubRoutes                 = require('./routes/hubRoutes');
const parcelRoutes              = require('./routes/parcelRoutes');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── 1. Request logger ─────────────────────────────────────────────────────────
app.use(requestLogger);

// ── 2. JSON body parser ───────────────────────────────────────────────────────
app.use(express.json());

// ── 3. CORS ───────────────────────────────────────────────────────────────────
app.use(cors({
  origin:         ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:4173'],
  methods:        ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ── 4. API routers ────────────────────────────────────────────────────────────
app.use('/api/v1/auth',    authRoutes);
app.use('/api/v1/hubs',    hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'SwiftParcel API is running.' });
});

// ── 5. 404 handler ────────────────────────────────────────────────────────────
app.use(notFound);

// ── 6. Global error handler ───────────────────────────────────────────────────
app.use(globalError);

// ── Startup ───────────────────────────────────────────────────────────────────
async function start() {
  try {
    await connectDB();      // must succeed before we serve requests
    await runSeeds();       // idempotent: safe to run on every restart

    app.listen(PORT, () => {
      console.log(`SwiftParcel API running on http://localhost:${PORT}`);
      console.log('Press Ctrl+C to stop.\n');
    });
  } catch (err) {
    console.error('[STARTUP ERROR]', err.message);
    process.exit(1);       // crash loudly so the problem is visible
  }
}

start();
