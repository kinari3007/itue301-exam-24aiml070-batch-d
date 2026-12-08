// middleware/requestLogger.js
// Logs every request with method, path, final HTTP status and response time.
// Applied globally in server.js before all routes.
//
// Uses res.on('finish') so the status code is captured AFTER the response
// has been sent – this gives the real final status, not a default.
//
// Example output:
//   [POST] /api/v1/auth/login [200] [12ms]

function requestLogger(req, res, next) {
  const start = Date.now(); // record when the request arrived

  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${req.method}] ${req.path} [${res.statusCode}] [${duration}ms]`);
  });

  next(); // pass control to the next middleware
}

module.exports = requestLogger;
