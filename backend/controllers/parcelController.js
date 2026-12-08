// controllers/parcelController.js
// POST  /api/v1/parcels              – book a parcel (customer)
// GET   /api/v1/parcels/my           – get own parcels (customer)
// PATCH /api/v1/parcels/:id/cancel   – cancel own parcel (owner)
// PATCH /api/v1/parcels/:id/status   – update status (agent)

const Parcel = require('../models/Parcel');
const Hub    = require('../models/Hub');

// ── Charge formula ────────────────────────────────────────────────────────────
// Server always calculates; any charge sent by the client is ignored.
// Base = 50 + (20 × weightKg). Express: × 1.5. Round to nearest rupee.
function calculateCharge(weightKg, serviceType) {
  const base = 50 + 20 * weightKg;
  return serviceType === 'express' ? Math.round(base * 1.5) : Math.round(base);
}

// ── Status transition rules ───────────────────────────────────────────────────
const STATUS_ORDER = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

function isValidTransition(current, next) {
  const ci = STATUS_ORDER.indexOf(current);
  const ni = STATUS_ORDER.indexOf(next);
  return ci !== -1 && ni === ci + 1;
}

// ── Tracking ID generator ─────────────────────────────────────────────────────
function generateTrackingId() {
  const ts     = Date.now();
  const random = Math.floor(1000 + Math.random() * 9000);
  return `SP${ts}-${random}`;
}

// ── POST /api/v1/parcels ──────────────────────────────────────────────────────
async function bookParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    // Find the hub by slugId (frontend sends "hub-mum-01") OR by ObjectId
    let hub = null;
    if (originHubId.match(/^[a-f\d]{24}$/i)) {
      hub = await Hub.findById(originHubId);
    }
    if (!hub) {
      hub = await Hub.findOne({ slugId: originHubId });
    }

    if (!hub) {
      return res.status(400).json({
        success: false,
        message: `Origin hub not found: ${originHubId}`,
      });
    }

    // Task 4 addition: reject bookings from non-operational hubs
    if (!hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: `Hub "${hub.name}" is currently not operational and cannot accept new parcels.`,
      });
    }

    const charge     = calculateCharge(weightKg, serviceType);
    const trackingId = generateTrackingId();

    const newParcel = await Parcel.create({
      trackingId,
      customerId:      req.user.id,     // MongoDB ObjectId string from JWT
      originHubId:     hub._id,         // store the real ObjectId reference
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType,
      charge,
      status: 'booked',
    });

    // HTTP 201 – frontend reads result.trackingId directly
    return res.status(201).json(newParcel);
  } catch (err) {
    // Handle rare tracking ID collision (unique index violation)
    if (err.code === 11000 && err.keyValue && err.keyValue.trackingId) {
      return res.status(500).json({
        success: false,
        message: 'Tracking ID collision. Please try again.',
      });
    }
    next(err);
  }
}

// ── GET /api/v1/parcels/my ────────────────────────────────────────────────────
// Returns a plain array (frontend does setParcels(data)).
// Populates originHubId so the response includes hub name and city.
async function getMyParcels(req, res, next) {
  try {
    const parcels = await Parcel
      .find({ customerId: req.user.id })
      .populate('originHubId', 'name city slugId')  // attach hub name + city
      .sort({ createdAt: -1 });                       // newest first

    // Return plain array – no wrapper object
    return res.status(200).json(parcels);
  } catch (err) {
    next(err);
  }
}

// ── PATCH /api/v1/parcels/:id/cancel ─────────────────────────────────────────
// :id is a MongoDB ObjectId (sent as parcel._id by MyParcelsPage).
async function cancelParcel(req, res, next) {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    // Ownership check: compare ObjectId strings
    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to cancel this parcel.',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel a parcel with status "${parcel.status}". Only "booked" parcels can be cancelled.`,
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    // Return the updated parcel.
    // MyParcelsPage does: setParcels(prev => prev.map(p => p._id === updated._id ? updated : p))
    return res.status(200).json(parcel);
  } catch (err) {
    next(err);
  }
}

// ── PATCH /api/v1/parcels/:id/status ─────────────────────────────────────────
// Agent only. Enforces the booked → in-transit → out-for-delivery → delivered chain.
async function updateStatus(req, res, next) {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'status field is required.',
      });
    }

    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    if (!isValidTransition(parcel.status, status)) {
      const nextAllowed = STATUS_ORDER[STATUS_ORDER.indexOf(parcel.status) + 1] || 'none (already delivered)';
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from "${parcel.status}" to "${status}". Allowed next status: "${nextAllowed}"`,
      });
    }

    parcel.status = status;
    await parcel.save();

    return res.status(200).json(parcel);
  } catch (err) {
    next(err);
  }
}

// ── GET /api/v1/parcels/all ───────────────────────────────────────────────────
// Agent only. Returns every parcel in the system, newest first.
// Populates customer name/email and origin hub name/city for display.
async function getAllParcels(req, res, next) {
  try {
    const parcels = await Parcel
      .find()
      .populate('customerId',  'name email')
      .populate('originHubId', 'name city')
      .sort({ createdAt: -1 });

    return res.status(200).json(parcels);
  } catch (err) {
    next(err);
  }
}

module.exports = { bookParcel, getMyParcels, cancelParcel, updateStatus, getAllParcels };
