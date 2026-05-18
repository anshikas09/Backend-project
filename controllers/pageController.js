const Message = require('../models/Message');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Show about page
// @route   GET /about
// @access  Public
const getAboutPage = (req, res) => {
    res.render('about');
};

// @desc    Show contact page
// @route   GET /contact
// @access  Public
const getContactPage = (req, res) => {
    const success = req.query.success || null;
    const error = req.query.error || null;
    res.render('contact', { success, error });
};

// @desc    Submit contact message
// @route   POST /contact
// @access  Public
const submitContact = asyncHandler(async (req, res) => {
    const message = new Message(req.body);
    await message.save();
    res.redirect('/contact?success=' + encodeURIComponent('Message Saved ✅'));
});

module.exports = {
    getAboutPage,
    getContactPage,
    submitContact
};
