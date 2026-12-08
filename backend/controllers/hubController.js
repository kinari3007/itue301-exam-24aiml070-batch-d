// controllers/hubController.js
// GET  /api/v1/hubs        – public, returns all hubs
// PATCH /api/v1/hubs/:id   – agent only, toggles isOperational

const store = require('../data/store');

// ── GET /api/v1/hubs ──────────────────────────────────────────────────────────
function getHubs(req, res) {
  return res.status(200).json(store.hubs);
}

// ── PATCH /api/v1/hubs/:id ────────────────────────────────────────────────────
// Toggles the isOperational flag on the specified hub.
function updateHub(req, res) {
  const hub = store.hubs.find((h) => h._id === req.params.id);

  if (!hub) {
    return res.status(404).json({
      success: false,
      message: `Hub not found: ${req.params.id}`,
    });
  }

  // Toggle operational status
  hub.isOperational = !hub.isOperational;

  return res.status(200).json({
    success: true,
    message: `Hub "${hub.name}" is now ${hub.isOperational ? 'operational' : 'non-operational'}.`,
    hub,
  });
}

module.exports = { getHubs, updateHub };
