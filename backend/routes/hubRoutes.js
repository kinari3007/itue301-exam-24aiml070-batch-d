// routes/hubRoutes.js

const express       = require('express');
const hubController = require('../controllers/hubController');
const authGuard     = require('../middleware/authGuard');
const authorize     = require('../middleware/authorize');

const router = express.Router();

// GET /api/v1/hubs – public
router.get('/', hubController.getHubs);

// PATCH /api/v1/hubs/:id – agent only
router.patch('/:id', authGuard, authorize('agent'), hubController.updateHub);

module.exports = router;
