const express = require('express');
const router = express.Router();
const { adminProtect } = require('../middleware/authMiddleware');
const {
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
} = require('../controllers/adminController');

router.route('/admin/login')
    .get(getAdminLoginPage)
    .post(loginAdmin);

router.get('/admin/logout', logoutAdmin);

// All routes below are protected by adminProtect middleware
router.get('/admin', adminProtect, getAdminDashboard);
router.get('/registrations', adminProtect, getRegistrations);
router.get('/messages', adminProtect, getMessages);

router.route('/add-event')
    .get(adminProtect, getAddEventPage)
    .post(adminProtect, addEvent);

router.route('/edit-event/:id')
    .get(adminProtect, getEditEventPage)
    .post(adminProtect, editEvent);

router.post('/delete-event/:id', adminProtect, deleteEvent);

module.exports = router;
