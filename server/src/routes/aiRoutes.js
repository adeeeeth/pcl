const express = require('express');
const router = express.Router();
const {
  chatBot,
  getRecommendations,
  submitFeedback
} = require('../controllers/aiController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/chat', chatBot);
router.get('/recommendations', protect, getRecommendations);
router.post('/feedback/:eventId', protect, submitFeedback);

module.exports = router;
