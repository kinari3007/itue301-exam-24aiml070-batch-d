// middleware/authGuard.js
// Verifies the JWT Bearer token on every protected route.
//
// If the token is valid, it attaches req.user = { id, role } so
// downstream controllers know who is making the request.
//
// Returns 401 for missing, invalid or expired tokens.

const jwt = require('jsonwebtoken');

function authGuard(req, res, next) {
  // The Authorization header must look like: "Bearer <token>"
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token provided.',
    });
  }

  const token = authHeader.split(' ')[1]; // extract the part after "Bearer "

  try {
    // jwt.verify throws if the token is invalid or expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach the decoded payload to the request for use in controllers
    req.user = { id: decoded.id, role: decoded.role };

    next(); // token is valid – move on
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Token is invalid or has expired.',
    });
  }
}

module.exports = authGuard;
