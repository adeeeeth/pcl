const mongoose = require('mongoose');

const FeedbackSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  eventId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Event',
    required: true
  },
  text: {
    type: String,
    required: [true, 'Please add some feedback text'],
    maxlength: 500
  },
  sentimentScore: {
    type: String, // 'Positive', 'Neutral', 'Negative' from AI analysis
    default: 'Neutral'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Feedback', FeedbackSchema);
