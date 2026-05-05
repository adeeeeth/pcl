const express = require('express');
const router = express.Router();
const {
  registerForEvent,
  getMyRegistrations,
  getEventRegistrations,
  scanQrCode
} = require('../controllers/registrationController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.post('/scan', protect, authorize('admin'), scanQrCode);
router.get('/my', protect, getMyRegistrations);
router.get('/event/:eventId', protect, authorize('admin'), getEventRegistrations);
router.post('/:eventId', protect, registerForEvent);

module.exports = router;
