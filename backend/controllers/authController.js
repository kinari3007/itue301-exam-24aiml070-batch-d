// controllers/authController.js
// Handles customer registration and login.
// Uses bcryptjs for password hashing and jsonwebtoken for JWT generation.

const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const store  = require('../data/store');

// ── Seed agent ────────────────────────────────────────────────────────────────
// Called once from server.js after dependencies load.
// Creates a default agent account so the /agent route can be tested.
async function seedAgent() {
  if (store.agentSeeded) return;

  const hash = await bcrypt.hash('agent123', 10);
  const seed = store.getSeedAgent();

  store.customers.push({
    _id:      store.nextCustomerId(),
    name:     seed.name,
    email:    seed.email,
    password: hash,
    phone:    seed.phone,
    role:     seed.role,         // "agent"
  });

  store.agentSeeded = true;
  console.log('[SEED] Agent account ready – email: agent@swiftparcel.com / password: agent123');
}

// ── Helper: strip password before sending customer data ───────────────────────
function safeCustomer(customer) {
  const { password, ...safe } = customer;
  return safe;
}

// ── POST /api/v1/auth/register ────────────────────────────────────────────────
async function register(req, res, next) {
  try {
    const { name, email, password, phone } = req.body;

    // Basic presence check
    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: 'name, email, password and phone are all required.',
      });
    }

    // Duplicate email check
    const existing = store.customers.find(
      (c) => c.email.toLowerCase() === email.toLowerCase()
    );
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    // Hash the password (salt rounds = 10)
    const hashedPassword = await bcrypt.hash(password, 10);

    // Build the new customer – role is ALWAYS "customer" regardless of input
    const newCustomer = {
      _id:      store.nextCustomerId(),
      name:     name.trim(),
      email:    email.toLowerCase().trim(),
      password: hashedPassword,
      phone:    phone.trim(),
      role:     'customer',       // clients cannot choose their own role
    };

    store.customers.push(newCustomer);

    return res.status(201).json({
      success: true,
      message: 'Registration successful.',
      customer: safeCustomer(newCustomer),
    });
  } catch (err) {
    next(err);
  }
}

// ── POST /api/v1/auth/login ───────────────────────────────────────────────────
// Response shape expected by AuthContext.login():
//   { customer: {...}, token: "...", role: "..." }
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'email and password are required.',
      });
    }

    // Look up by email (case-insensitive)
    const customer = store.customers.find(
      (c) => c.email.toLowerCase() === email.toLowerCase()
    );

    if (!customer) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Compare the plain password against the stored hash
    const passwordMatch = await bcrypt.compare(password, customer.password);
    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Sign a JWT containing id and role, expiring in 1 hour
    const token = jwt.sign(
      { id: customer._id, role: customer.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Return shape: { customer, token, role }
    // AuthContext reads data.customer, data.token and data.role from this.
    return res.status(200).json({
      customer: safeCustomer(customer),
      token,
      role: customer.role,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, seedAgent };
