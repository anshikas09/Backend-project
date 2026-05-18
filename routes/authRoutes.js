const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const {
    getSignupPage,
    registerUser,
    getLoginPage,
    loginUser,
    googleAuth,
    logoutUser,
    getForgotPasswordPage,
    resetPassword
} = require('../controllers/authController');

router.route('/signup')
    .get(getSignupPage)
    .post(upload.single('profilePic'), registerUser);

router.route('/login')
    .get(getLoginPage)
    .post(loginUser);

router.post('/auth/google', googleAuth);
router.get('/logout', logoutUser);

router.route('/forgot-password')
    .get(getForgotPasswordPage);

router.post('/reset-password', resetPassword);

module.exports = router;
