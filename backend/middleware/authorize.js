// middleware/authorize.js
// Role-based access control. Used AFTER authGuard.
//
// Usage in routes:
//   router.patch('/:id', authGuard, authorize('agent'), hubController.updateHub);
//
// authorize() returns a middleware function that checks req.user.role
// against the allowed roles list. Returns 403 if the role is not permitted.

function authorize(...allowedRoles) {
  return function (req, res, next) {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
      });
    }
    next();
  };
}

module.exports = authorize;
