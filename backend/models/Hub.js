// models/Hub.js
// Mongoose schema for courier hubs.
//
// slugId compatibility note:
// The React frontend's BookParcelPage hardcodes hub IDs as strings
// (e.g. "hub-mum-01") in its ORIGIN_HUBS dropdown. MongoDB generates
// ObjectId _id values, so we store the original string in a 'slugId'
// field. The parcel booking controller looks up hubs by slugId when
// the client sends one of these short IDs.

const mongoose = require('mongoose');

const hubSchema = new mongoose.Schema(
  {
    // Human-readable slug matching the frontend ORIGIN_HUBS list
    slugId: {
      type:   String,
      unique: true,
      sparse: true,   // allows documents without slugId if ever needed
    },
    name: {
      type:     String,
      required: [true, 'Hub name is required.'],
      trim:     true,
    },
    city: {
      type:     String,
      required: [true, 'City is required.'],
      trim:     true,
    },
    pincode: {
      type:     String,
      required: [true, 'Pincode is required.'],
      match:    [/^\d{6}$/, 'Pincode must be exactly 6 digits.'],
    },
    isOperational: {
      type:    Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Hub', hubSchema, 'hubs');
