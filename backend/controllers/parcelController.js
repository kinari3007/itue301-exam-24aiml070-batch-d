// controllers/parcelController.js
// POST  /api/v1/parcels              – book a parcel (customer)
// GET   /api/v1/parcels/my           – get own parcels (customer)
// PATCH /api/v1/parcels/:id/cancel   – cancel own parcel (owner)
// PATCH /api/v1/parcels/:id/status   – update status (agent)

const store = require('../data/store');

// ── Charge formula ────────────────────────────────────────────────────────────
// Server always calculates the charge; the client estimate is ignored.
function calculateCharge(weightKg, serviceType) {
  const base = 50 + 20 * weightKg;
  return serviceType === 'express' ? Math.round(base * 1.5) : Math.round(base);
}

// ── Status transition rules ───────────────────────────────────────────────────
// Only the next status in this sequence is allowed.
const STATUS_ORDER = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

function isValidTransition(current, next) {
  const currentIndex = STATUS_ORDER.indexOf(current);
  const nextIndex    = STATUS_ORDER.indexOf(next);
  // next must be exactly one step ahead
  return currentIndex !== -1 && nextIndex === currentIndex + 1;
}

// ── POST /api/v1/parcels ──────────────────────────────────────────────────────
// validateParcel middleware has already confirmed all fields are present/valid.
function bookParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    // Confirm the hub exists
    const hub = store.hubs.find((h) => h._id === originHubId);
    if (!hub) {
      return res.status(400).json({
        success: false,
        message: `Origin hub not found: ${originHubId}`,
      });
    }

    const charge = calculateCharge(weightKg, serviceType);

    const newParcel = {
      _id:             store.nextParcelId(),
      trackingId:      store.generateTrackingId(),
      customerId:      req.user.id,            // from authGuard → req.user
      originHubId,
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType,
      status:          'booked',
      charge,
      createdAt:       new Date().toISOString(),
    };

    store.parcels.push(newParcel);

    // HTTP 201 – include the full parcel so the frontend can read trackingId
    return res.status(201).json(newParcel);
  } catch (err) {
    next(err);
  }
}

// ── GET /api/v1/parcels/my ────────────────────────────────────────────────────
// Returns only parcels belonging to the authenticated customer.
// Sorted newest first. Enriches each parcel with its origin hub details.
function getMyParcels(req, res, next) {
  try {
    const myParcels = store.parcels
      .filter((p) => p.customerId === req.user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((parcel) => {
        // Attach hub info where available
        const hub = store.hubs.find((h) => h._id === parcel.originHubId) || null;
        return { ...parcel, originHub: hub };
      });

    // Frontend expects a plain array: setParcels(data)
    return res.status(200).json(myParcels);
  } catch (err) {
    next(err);
  }
}

// ── PATCH /api/v1/parcels/:id/cancel ─────────────────────────────────────────
// Only the parcel owner can cancel. Only allowed when status is "booked".
function cancelParcel(req, res, next) {
  try {
    const parcel = store.parcels.find((p) => p._id === req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    // Ownership check
    if (parcel.customerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to cancel this parcel.',
      });
    }

    // Can only cancel when booked
    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel a parcel with status "${parcel.status}". Only "booked" parcels can be cancelled.`,
      });
    }

    parcel.status = 'cancelled';

    // Return the updated parcel.
    // MyParcelsPage does: setParcels(prev => prev.map(p => p._id === updated._id ? updated : p))
    // so the shape must include _id at the top level – it already does.
    return res.status(200).json(parcel);
  } catch (err) {
    next(err);
  }
}

// ── PATCH /api/v1/parcels/:id/status ─────────────────────────────────────────
// Agent only. Enforces the fixed status progression order.
function updateStatus(req, res, next) {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'status field is required.',
      });
    }

    const parcel = store.parcels.find((p) => p._id === req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    if (!isValidTransition(parcel.status, status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from "${parcel.status}" to "${status}". Allowed next status: "${STATUS_ORDER[STATUS_ORDER.indexOf(parcel.status) + 1] || 'none (already delivered)'}"`,
      });
    }

    parcel.status = status;

    return res.status(200).json(parcel);
  } catch (err) {
    next(err);
  }
}

module.exports = { bookParcel, getMyParcels, cancelParcel, updateStatus };
