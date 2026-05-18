const Event = require('../models/Event');
const Registration = require('../models/Registration');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Show home page with events
// @route   GET /
// @access  Public
const getHomePage = asyncHandler(async (req, res) => {
    const events = await Event.find().sort({ createdAt: -1 });
    const username = res.locals.user?.name;
    res.render('home', { events, username });
});

// @desc    Register for an event
// @route   POST /register-event
// @access  Private
const registerEvent = asyncHandler(async (req, res) => {
    const registration = new Registration({
        event: req.body.eventName,
        name: req.body.name,
        email: req.body.email,
        phone: req.body.phone,
        department: req.body.department,
        message: req.body.message || '',
        time: new Date()
    });
    await registration.save();
    res.redirect('/registrations?success=1');
});

module.exports = {
    getHomePage,
    registerEvent
};
