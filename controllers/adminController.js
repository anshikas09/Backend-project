const Admin = require('../models/Admin');
const Event = require('../models/Event');
const Message = require('../models/Message');
const Registration = require('../models/Registration');
const asyncHandler = require('../utils/asyncHandler');
const { generateToken } = require('../services/authService');

// @desc    Show admin login page
// @route   GET /admin/login
// @access  Public
const getAdminLoginPage = (req, res) => {
    if (req.cookies.adminToken) return res.redirect('/admin');
    const error = req.query.error || null;
    res.render('adminLogin', { error });
};

// @desc    Admin login
// @route   POST /admin/login
// @access  Public
const loginAdmin = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    
    const admin = await Admin.findOne({ email });

    if (admin && (await admin.matchPassword(password))) {
        const adminData = { name: admin.name, email: admin.email };
        const token = generateToken(adminData);
        res.cookie('adminToken', token, { httpOnly: true, maxAge: 5 * 60 * 1000 });
        res.redirect('/admin');
    } else {
        res.render('adminLogin', { error: 'Invalid admin credentials.' });
    }
});

// @desc    Admin logout
// @route   GET /admin/logout
// @access  Private (Admin)
const logoutAdmin = (req, res) => {
    res.clearCookie('adminToken');
    res.redirect('/admin/login');
};

// @desc    Admin dashboard
// @route   GET /admin
// @access  Private (Admin)
const getAdminDashboard = asyncHandler(async (req, res) => {
    const messages = await Message.find().sort({ createdAt: -1 });
    const registrations = await Registration.find().sort({ createdAt: -1 });
    const events = await Event.find().sort({ createdAt: -1 });
    res.render('admin', { messages, registrations, events });
});

// @desc    Show registrations
// @route   GET /registrations
// @access  Private (Admin)
const getRegistrations = asyncHandler(async (req, res) => {
    const regs = await Registration.find().sort({ createdAt: -1 });
    res.render('registrations', { regs });
});

// @desc    Show add event page
// @route   GET /add-event
// @access  Private (Admin)
const getAddEventPage = (req, res) => {
    const error = req.query.error || null;
    res.render('addEvent', { error });
};

// @desc    Add new event
// @route   POST /add-event
// @access  Private (Admin)
const addEvent = asyncHandler(async (req, res) => {
    const newEvent = new Event({
        id: Date.now().toString(),
        name: req.body.name || req.body.title,
        date: req.body.date,
        venue: req.body.venue,
        time: req.body.time || '',
        description: req.body.description || '',
        capacity: req.body.capacity || '',
        category: req.body.category || ''
    });
    await newEvent.save();
    res.redirect('/admin');
});

// @desc    Delete event
// @route   POST /delete-event/:id
// @access  Private (Admin)
const deleteEvent = asyncHandler(async (req, res) => {
    const id = req.params.id;
    await Event.deleteOne({ id: id });
    res.redirect('/admin');
});

// @desc    Show edit event page
// @route   GET /edit-event/:id
// @access  Private (Admin)
const getEditEventPage = asyncHandler(async (req, res) => {
    const event = await Event.findOne({ id: req.params.id });
    if (!event) return res.redirect('/admin');
    res.render('editEvent', { event });
});

// @desc    Edit event
// @route   POST /edit-event/:id
// @access  Private (Admin)
const editEvent = asyncHandler(async (req, res) => {
    const event = await Event.findOne({ id: req.params.id });
    if (!event) return res.redirect('/admin');

    event.name = req.body.name || event.name;
    event.date = req.body.date || event.date;
    event.venue = req.body.venue || event.venue;
    event.time = req.body.time || event.time || '';
    event.description = req.body.description || event.description || '';
    event.capacity = req.body.capacity || event.capacity || '';
    event.category = req.body.category || event.category || '';

    await event.save();
    res.redirect('/admin');
});

// @desc    Show messages page
// @route   GET /messages
// @access  Private (Admin)
const getMessages = asyncHandler(async (req, res) => {
    const messages = await Message.find().sort({ createdAt: -1 });
    const registrations = await Registration.find().sort({ createdAt: -1 });
    const events = await Event.find().sort({ createdAt: -1 });
    res.render('admin', { messages, registrations, events });
});

module.exports = {
    getAdminLoginPage,
    loginAdmin,
    logoutAdmin,
    getAdminDashboard,
    getRegistrations,
    getAddEventPage,
    addEvent,
    deleteEvent,
    getEditEventPage,
    editEvent,
    getMessages
};
