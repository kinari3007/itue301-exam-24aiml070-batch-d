// data/store.js
// Temporary in-memory storage for Task 3.
// This file is the ONLY place that holds application data.
// In Task 4, replace these arrays with Mongoose model calls –
// only the controllers need to change, not the routes or middleware.

// ── Customers ─────────────────────────────────────────────────────────────────
// Each customer object shape:
// {
//   _id:      string  (unique, e.g. "cust-1")
//   name:     string
//   email:    string  (unique)
//   password: string  (bcrypt hash – never returned to client)
//   phone:    string
//   role:     "customer" | "agent"
// }
const customers = [];

// Pre-seed one agent account so the /agent route can be tested immediately.
// Password is "agent123" – hashed below after bcryptjs loads in the controller.
// We store the plain object here; the hash is applied in authController.js
// at startup via the seedAgent() call exported from this file.
let agentSeeded = false;

function getSeedAgent() {
  return {
    name:  'SwiftParcel Agent',
    email: 'agent@swiftparcel.com',
    phone: '9000000000',
    role:  'agent',
  };
}

// ── Hubs ──────────────────────────────────────────────────────────────────────
// Each hub object shape:
// {
//   _id:           string
//   name:          string
//   city:          string
//   isOperational: boolean
// }
//
// Hub IDs match the ORIGIN_HUBS list hardcoded in BookParcelPage.jsx
// so the frontend dropdown works immediately with the backend.
const hubs = [
  { _id: 'hub-mum-01', name: 'Mumbai Central Hub',  city: 'Mumbai',    isOperational: true  },
  { _id: 'hub-del-01', name: 'Delhi North Hub',      city: 'Delhi',     isOperational: true  },
  { _id: 'hub-blr-01', name: 'Bengaluru Tech Hub',   city: 'Bengaluru', isOperational: true  },
  { _id: 'hub-che-01', name: 'Chennai South Hub',    city: 'Chennai',   isOperational: true  },
  { _id: 'hub-kol-01', name: 'Kolkata East Hub',     city: 'Kolkata',   isOperational: false },
];

// ── Parcels ───────────────────────────────────────────────────────────────────
// Each parcel object shape:
// {
//   _id:             string  (unique)
//   trackingId:      string  (e.g. "SP1700000000000-4521")
//   customerId:      string  (references customer._id)
//   originHubId:     string  (references hub._id)
//   destinationCity: string
//   weightKg:        number
//   serviceType:     "standard" | "express"
//   status:          "booked" | "in-transit" | "out-for-delivery" | "delivered" | "cancelled"
//   charge:          number  (rupees, server-calculated)
//   createdAt:       string  (ISO date)
// }
const parcels = [];

// ── ID counters ───────────────────────────────────────────────────────────────
// Simple numeric counters for generating unique IDs without a database.
let customerCounter = 0;
let parcelCounter   = 0;

function nextCustomerId() {
  customerCounter += 1;
  return `cust-${customerCounter}`;
}

function nextParcelId() {
  parcelCounter += 1;
  return `parcel-${parcelCounter}`;
}

// ── Tracking ID generator ─────────────────────────────────────────────────────
// Format: SP<timestamp>-<4 random digits>  e.g. SP1700000000000-4521
function generateTrackingId() {
  const ts     = Date.now();
  const random = Math.floor(1000 + Math.random() * 9000); // 4-digit number
  return `SP${ts}-${random}`;
}

module.exports = {
  customers,
  hubs,
  parcels,
  getSeedAgent,
  nextCustomerId,
  nextParcelId,
  generateTrackingId,
  get agentSeeded()      { return agentSeeded; },
  set agentSeeded(value) { agentSeeded = value; },
};
