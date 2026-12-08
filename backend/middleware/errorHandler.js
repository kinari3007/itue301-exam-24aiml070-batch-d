// middleware/errorHandler.js
// Two handlers registered at the very end of server.js:
//   1. notFound  – catches requests to undefined routes (HTTP 404)
//   2. globalError – catches any error passed via next(err) (HTTP 500)
//
// Both return structured JSON: { success: false, message: "..." }
// Stack traces are never sent to the client.

function notFound(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// Express recognises a 4-argument function as an error handler.
// eslint-disable-next-line no-unused-vars
function globalError(err, req, res, next) {
  // Log the full error on the server for debugging
  console.error('[ERROR]', err.message);

  // Send a safe, generic message to the client
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'An unexpected server error occurred.',
  });
}

module.exports = { notFound, globalError };
