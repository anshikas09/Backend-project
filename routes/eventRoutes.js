const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getHomePage, registerEvent } = require('../controllers/eventController');

router.get('/', getHomePage);
router.post('/register-event', protect, registerEvent);

module.exports = router;
