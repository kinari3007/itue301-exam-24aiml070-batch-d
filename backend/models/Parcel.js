// models/Parcel.js
// Mongoose schema for parcels booked by customers.
//
// References:
//   customerId  → customers collection (Customer model)
//   originHubId → hubs collection (Hub model)
//
// Compound index on { customerId, createdAt: -1 } speeds up the
// "my parcels" query which filters by customer and sorts newest first.

const mongoose = require('mongoose');

const parcelSchema = new mongoose.Schema(
  {
    trackingId: {
      type:     String,
      required: [true, 'Tracking ID is required.'],
      unique:   true,
    },
    customerId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Customer',
      required: [true, 'Customer ID is required.'],
    },
    originHubId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Hub',
      required: [true, 'Origin hub ID is required.'],
    },
    destinationCity: {
      type:     String,
      required: [true, 'Destination city is required.'],
      trim:     true,
    },
    weightKg: {
      type:    Number,
      required: [true, 'Weight is required.'],
      min:     [0.1, 'Weight must be at least 0.1 kg.'],
      max:     [30,  'Weight cannot exceed 30 kg.'],
    },
    serviceType: {
      type:    String,
      enum:    ['standard', 'express'],
      default: 'standard',
    },
    charge: {
      type:     Number,
      required: [true, 'Charge is required.'],
      min:      [0, 'Charge cannot be negative.'],
    },
    status: {
      type:    String,
      enum:    ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'],
      default: 'booked',
    },
  },
  { timestamps: true }   // createdAt used for sorting newest-first
);

// Compound index: speeds up GET /api/v1/parcels/my
// Finds parcels by owner and returns them newest-first without a full scan.
parcelSchema.index({ customerId: 1, createdAt: -1 });

module.exports = mongoose.model('Parcel', parcelSchema, 'parcels');
