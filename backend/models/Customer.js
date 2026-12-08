// models/Customer.js
// Mongoose schema for registered users (customers and agents).
//
// IMPORTANT: password has select: false so it is NEVER returned in
// normal queries. Any code that needs the password (login) must
// explicitly call .select('+password').

const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: [true, 'Name is required.'],
      trim:     true,
    },
    email: {
      type:      String,
      required:  [true, 'Email is required.'],
      unique:    true,          // triggers a MongoDB unique index
      lowercase: true,          // stored as lowercase always
      trim:      true,
    },
    password: {
      type:     String,
      required: [true, 'Password is required.'],
      select:   false,          // never returned unless explicitly selected
    },
    phone: {
      type:  String,
      trim:  true,
    },
    role: {
      type:    String,
      enum:    ['customer', 'agent', 'admin'],
      default: 'customer',
    },
  },
  { timestamps: true }          // adds createdAt and updatedAt automatically
);

// Collection name is explicitly 'customers'
module.exports = mongoose.model('Customer', customerSchema, 'customers');
