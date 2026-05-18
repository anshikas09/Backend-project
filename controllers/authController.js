const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { generateToken, verifyGoogleToken } = require('../services/authService');

// @desc    Show signup page
// @route   GET /signup
// @access  Public
const getSignupPage = (req, res) => {
    res.render('signup');
};

// @desc    Register a new user
// @route   POST /signup
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
    const existingUser = await User.findOne({ email: req.body.email });
    if (existingUser) {
        return res.send(`
            <script>
                alert("Email already exists! Please use different email.");
                window.location.href = '/signup';
            </script>
        `);
    }

    const userData = { ...req.body };
    if (req.file) {
        userData.profilePic = '/uploads/' + req.file.filename;
    }

    const user = new User(userData);
    await user.save();
    res.redirect("/");
});

// @desc    Show login page
// @route   GET /login
// @access  Public
const getLoginPage = (req, res) => {
    const msg = req.query.msg || null;
    res.render('login', { msg });
};

// @desc    Login user & get token
// @route   POST /login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
        const userData = {
            name: user.name,
            email: user.email,
            profilePic: user.profilePic || null
        };
        const token = generateToken(userData);
        res.cookie('userToken', token, { httpOnly: true, maxAge: 5 * 60 * 1000 });
        res.redirect('/');
    } else {
        res.render('login', { error: "Invalid credential" });
    }
});

// @desc    Google Authentication
// @route   POST /auth/google
// @access  Public
const googleAuth = asyncHandler(async (req, res) => {
    const { credential } = req.body;
    const payload = await verifyGoogleToken(credential);

    let user = await User.findOne({ $or: [{ googleId: payload.sub }, { email: payload.email }] });

    if (!user) {
        user = new User({
            googleId: payload.sub,
            name: payload.name,
            email: payload.email,
            profilePic: payload.picture
        });
        await user.save();
    } else if (!user.googleId) {
        user.googleId = payload.sub;
        if (!user.profilePic && payload.picture) {
            user.profilePic = payload.picture;
        }
        await user.save();
    }

    const userData = {
        name: user.name,
        email: user.email,
        profilePic: user.profilePic || null
    };
    const token = generateToken(userData);
    res.cookie('userToken', token, { httpOnly: true, maxAge: 5 * 60 * 1000 });

    res.json({ success: true });
});

// @desc    Logout user
// @route   GET /logout
// @access  Public
const logoutUser = (req, res) => {
    res.clearCookie('userToken');
    res.redirect('/');
};

// @desc    Show forgot password page
// @route   GET /forgot-password
// @access  Public
const getForgotPasswordPage = (req, res) => {
    res.render('forgotPassword');
};

// @desc    Reset password
// @route   POST /reset-password
// @access  Public
const resetPassword = asyncHandler(async (req, res) => {
    const { email, newPassword, confirmPassword } = req.body;
    if (newPassword !== confirmPassword) {
        return res.render('forgotPassword', { error: 'Passwords do not match.' });
    }
    
    const user = await User.findOne({ email });
    if (!user) {
        return res.render('forgotPassword', { error: 'No account found with this email.' });
    }
    
    user.password = newPassword;
    await user.save();
    res.redirect('/login?msg=' + encodeURIComponent('Password reset successfully! Please login with your new password.'));
});

module.exports = {
    getSignupPage,
    registerUser,
    getLoginPage,
    loginUser,
    googleAuth,
    logoutUser,
    getForgotPasswordPage,
    resetPassword
};
