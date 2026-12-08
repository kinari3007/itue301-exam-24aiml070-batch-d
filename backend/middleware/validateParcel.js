// middleware/validateParcel.js
// Validates the request body before a parcel is booked.
// Returns HTTP 400 with a clear message if any field is missing or invalid.
// This runs BEFORE the controller so invalid data never reaches storage.
//
// Required fields:
//   originHubId     – non-empty string
//   destinationCity – non-empty string
//   weightKg        – a positive number
//   serviceType     – exactly "standard" or "express"

function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;

  if (!originHubId || typeof originHubId !== 'string' || originHubId.trim() === '') {
    return res.status(400).json({
      success: false,
      message: 'originHubId is required.',
    });
  }

  if (!destinationCity || typeof destinationCity !== 'string' || destinationCity.trim() === '') {
    return res.status(400).json({
      success: false,
      message: 'destinationCity is required.',
    });
  }

  if (weightKg === undefined || weightKg === null || typeof weightKg !== 'number' || weightKg <= 0) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a positive number.',
    });
  }

  if (!serviceType || !['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: 'serviceType must be "standard" or "express".',
    });
  }

  next(); // all fields are valid
}

module.exports = validateParcel;
