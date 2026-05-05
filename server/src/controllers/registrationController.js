const crypto = require('crypto');
const Registration = require('../models/Registration');
const Event = require('../models/Event');

// @desc    Register for an event
// @route   POST /api/v1/registrations/:eventId
// @access  Private/Student
const registerForEvent = async (req, res) => {
  try {
    const eventId = req.params.eventId;
    const userId = req.user._id;

    // Check if event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if already registered
    const existingRegistration = await Registration.findOne({ userId, eventId });
    if (existingRegistration) {
      return res.status(400).json({ message: 'You have already registered for this event' });
    }

    // Generate unique QR token
    const qrToken = crypto.randomBytes(20).toString('hex') + '-' + userId + '-' + eventId;

    const registration = new Registration({
      userId,
      eventId,
      qrToken
    });

    await registration.save();
    res.status(201).json(registration);
  } catch (error) {
    if (error.code === 11000) {
       return res.status(400).json({ message: 'Already registered' });
    }
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get my registrations
// @route   GET /api/v1/registrations/my
// @access  Private
const getMyRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({ userId: req.user._id }).populate('eventId');
    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all registrations for an event
// @route   GET /api/v1/registrations/event/:eventId
// @access  Private/Admin
const getEventRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({ eventId: req.params.eventId }).populate('userId', 'name email');
    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark attendance via QR Scanned Token
// @route   POST /api/v1/registrations/scan
// @access  Private/Admin
const scanQrCode = async (req, res) => {
  try {
    const { qrToken } = req.body;

    const registration = await Registration.findOne({ qrToken }).populate('userId', 'name').populate('eventId', 'title');

    if (!registration) {
      return res.status(404).json({ message: 'Invalid QR Code' });
    }

    if (registration.attended) {
      return res.status(400).json({ message: 'User has already attended this event' });
    }

    registration.attended = true;
    await registration.save();

    res.json({ message: 'Attendance marked successfully', user: registration.userId, event: registration.eventId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerForEvent,
  getMyRegistrations,
  getEventRegistrations,
  scanQrCode
};
