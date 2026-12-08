// routes/parcelRoutes.js
// IMPORTANT: /my must be defined BEFORE /:id so Express does not
// mistake the literal string "my" for a parcel ID parameter.

const express           = require('express');
const parcelController  = require('../controllers/parcelController');
const authGuard         = require('../middleware/authGuard');
const authorize         = require('../middleware/authorize');
const validateParcel    = require('../middleware/validateParcel');

const router = express.Router();

// POST /api/v1/parcels – customer only
router.post(
  '/',
  authGuard,
  authorize('customer'),
  validateParcel,
  parcelController.bookParcel
);

// GET /api/v1/parcels/my – customer only
// Must be declared before /:id
router.get('/my', authGuard, authorize('customer'), parcelController.getMyParcels);

// GET /api/v1/parcels/all – agent only, returns every parcel
router.get('/all', authGuard, authorize('agent'), parcelController.getAllParcels);

// PATCH /api/v1/parcels/:id/cancel – authenticated user (ownership checked in controller)
router.patch('/:id/cancel', authGuard, parcelController.cancelParcel);

// PATCH /api/v1/parcels/:id/status – agent only
router.patch('/:id/status', authGuard, authorize('agent'), parcelController.updateStatus);

module.exports = router;
