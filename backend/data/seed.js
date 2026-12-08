// data/seed.js
// Idempotent seeding for hubs and the default agent account.
// Called from server.js AFTER the database connection is established.
//
// "Idempotent" means running this multiple times produces the same result –
// it checks whether data already exists before inserting anything.

const bcrypt   = require('bcryptjs');
const Hub      = require('../models/Hub');
const Customer = require('../models/Customer');

// ── Hub seed data ─────────────────────────────────────────────────────────────
// slugId values MUST match the ORIGIN_HUBS list in BookParcelPage.jsx
// so the frontend dropdown works without any changes.
const HUB_SEEDS = [
  { slugId: 'hub-mum-01', name: 'Mumbai Central Hub',  city: 'Mumbai',    pincode: '400001', isOperational: true  },
  { slugId: 'hub-del-01', name: 'Delhi North Hub',      city: 'Delhi',     pincode: '110001', isOperational: true  },
  { slugId: 'hub-blr-01', name: 'Bengaluru Tech Hub',   city: 'Bengaluru', pincode: '560001', isOperational: true  },
  { slugId: 'hub-che-01', name: 'Chennai South Hub',    city: 'Chennai',   pincode: '600001', isOperational: true  },
  { slugId: 'hub-kol-01', name: 'Kolkata East Hub',     city: 'Kolkata',   pincode: '700001', isOperational: false }, // non-operational
];

async function seedHubs() {
  for (const hubData of HUB_SEEDS) {
    // updateOne with upsert: insert if slugId doesn't exist, update if it does
    await Hub.updateOne(
      { slugId: hubData.slugId },   // filter: find by stable slug
      { $setOnInsert: hubData },    // only set fields on first insert
      { upsert: true }
    );
  }
  console.log('[SEED] Hubs ready in MongoDB.');
}

// ── Agent seed ────────────────────────────────────────────────────────────────
async function seedAgent() {
  const agentEmail = 'agent@swiftparcel.com';

  // If the agent already exists, skip – do NOT re-hash the password
  const existing = await Customer.findOne({ email: agentEmail });
  if (existing) {
    console.log('[SEED] Agent account already exists – skipping.');
    return;
  }

  const hashedPassword = await bcrypt.hash('agent123', 10);

  await Customer.create({
    name:     'SwiftParcel Agent',
    email:    agentEmail,
    password: hashedPassword,
    phone:    '9000000000',
    role:     'agent',
  });

  console.log('[SEED] Agent account created – email: agent@swiftparcel.com / password: agent123');
}

// ── Run all seeds ─────────────────────────────────────────────────────────────
async function runSeeds() {
  await seedHubs();
  await seedAgent();
}

module.exports = runSeeds;
