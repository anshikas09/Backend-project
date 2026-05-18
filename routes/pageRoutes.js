const express = require('express');
const router = express.Router();
const { getAboutPage, getContactPage, submitContact } = require('../controllers/pageController');

router.get('/about', getAboutPage);

router.route('/contact')
    .get(getContactPage)
    .post(submitContact);

module.exports = router;
