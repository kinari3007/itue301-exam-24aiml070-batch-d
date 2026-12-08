// controllers/authController.js
// Handles customer registration and login using MongoDB via Mongoose.
// bcryptjs and jsonwebtoken usage is unchanged from Task 3.

const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const Customer = require('../models/Customer');

// ── Helper: convert Mongoose document to safe plain object ───────────────────
// password has select:false so it won't appear in normal queries,
// but this helper guards against any edge case where it might slip through.
function safeCustomer(doc) {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  delete obj.password;
  return obj;
}

// ── POST /api/v1/auth/register ────────────────────────────────────────────────
async function register(req, res, next) {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: 'name, email, password and phone are all required.',
      });
    }

    // Duplicate email check (also caught by Mongoose unique index → 11000,
    // but an explicit check gives a cleaner 409 message)
    const existing = await Customer.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // role is always 'customer' – any role field sent by the client is ignored
    const newCustomer = await Customer.create({
      name:     name.trim(),
      email:    email.toLowerCase().trim(),
      password: hashedPassword,
      phone:    phone.trim(),
      role:     'customer',
    });

    return res.status(201).json({
      success:  true,
      message:  'Registration successful.',
      customer: safeCustomer(newCustomer),
    });
  } catch (err) {
    next(err);
  }
}

// ── POST /api/v1/auth/login ───────────────────────────────────────────────────
// Response shape expected by AuthContext.login():  { customer, token, role }
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'email and password are required.',
      });
    }

    // .select('+password') is REQUIRED because the field has select:false
    const customer = await Customer
      .findOne({ email: email.toLowerCase().trim() })
      .select('+password');

    if (!customer) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const passwordMatch = await bcrypt.compare(password, customer.password);
    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // JWT contains id (MongoDB ObjectId string) and role; expires in 1 hour
    const token = jwt.sign(
      { id: customer._id.toString(), role: customer.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Return the shape AuthContext expects: { customer, token, role }
    return res.status(200).json({
      customer: safeCustomer(customer),
      token,
      role: customer.role,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login };
