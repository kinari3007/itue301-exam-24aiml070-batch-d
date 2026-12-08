// middleware/errorHandler.js
// Two handlers registered at the very end of server.js:
//   1. notFound    – catches requests to undefined routes (HTTP 404)
//   2. globalError – catches any error passed via next(err)
//
// Task 4 addition: Mongoose-specific errors are mapped to meaningful
// HTTP status codes before the generic 500 fallback.
//
// All responses use { success: false, message: "..." }.
// Stack traces and DB internals are never sent to the client.

function notFound(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// eslint-disable-next-line no-unused-vars
function globalError(err, req, res, next) {
  // Log the full error server-side for debugging
  console.error('[ERROR]', err.name, '-', err.message);

  // ── Mongoose ValidationError (e.g. required field missing, enum mismatch) ──
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join(' '),
    });
  }

  // ── MongoDB duplicate key (unique index violation, e.g. duplicate email) ───
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      message: `${field} already exists. Please use a different value.`,
    });
  }

  // ── Mongoose CastError (e.g. invalid ObjectId format in URL param) ──────────
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ID format: "${err.value}" is not a valid identifier.`,
    });
  }

  // ── Generic fallback ─────────────────────────────────────────────────────────
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'An unexpected server error occurred.',
  });
}

module.exports = { notFound, globalError };
