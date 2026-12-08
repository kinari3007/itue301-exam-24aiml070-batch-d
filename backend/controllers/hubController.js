// controllers/hubController.js
// GET  /api/v1/hubs      – public, returns all hubs from MongoDB
// PATCH /api/v1/hubs/:id – agent only, toggles isOperational

const Hub = require('../models/Hub');

// ── GET /api/v1/hubs ──────────────────────────────────────────────────────────
async function getHubs(req, res, next) {
  try {
    const hubs = await Hub.find();
    return res.status(200).json(hubs);
  } catch (err) {
    next(err);
  }
}

// ── PATCH /api/v1/hubs/:id ────────────────────────────────────────────────────
// :id may be a MongoDB ObjectId OR a slugId string.
// We try ObjectId first; if it looks like a slug, we fall back to slugId lookup.
async function updateHub(req, res, next) {
  try {
    const { id } = req.params;

    // Try to find by MongoDB _id first; fall back to slugId
    let hub = null;
    if (id.match(/^[a-f\d]{24}$/i)) {
      hub = await Hub.findById(id);
    }
    if (!hub) {
      hub = await Hub.findOne({ slugId: id });
    }

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: `Hub not found: ${id}`,
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    return res.status(200).json({
      success: true,
      message: `Hub "${hub.name}" is now ${hub.isOperational ? 'operational' : 'non-operational'}.`,
      hub,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getHubs, updateHub };
