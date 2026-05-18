const { verifyToken } = require('../services/authService');

const protect = (req, res, next) => {
    if (!req.cookies.userToken) {
        return res.redirect('/login?msg=' + encodeURIComponent('Please login to continue'));
    }
    try {
        req.user = verifyToken(req.cookies.userToken);
        next();
    } catch (err) {
        res.clearCookie('userToken');
        return res.redirect('/login?msg=' + encodeURIComponent('Session expired. Please login again'));
    }
};

const adminProtect = (req, res, next) => {
    if (!req.cookies.adminToken) {
        return res.redirect('/admin/login?error=' + encodeURIComponent('Please login as admin to access this page'));
    }
    try {
        req.admin = verifyToken(req.cookies.adminToken);
        next();
    } catch (err) {
        res.clearCookie('adminToken');
        return res.redirect('/admin/login?error=' + encodeURIComponent('Session expired. Please login again'));
    }
};

const loadUserAndAdmin = (req, res, next) => {
    res.locals.GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
    res.locals.user = null;
    res.locals.admin = null;

    if (req.cookies.userToken) {
        try {
            res.locals.user = verifyToken(req.cookies.userToken);
        } catch (err) {
            res.clearCookie('userToken');
        }
    }

    if (req.cookies.adminToken) {
        try {
            res.locals.admin = verifyToken(req.cookies.adminToken);
        } catch (err) {
            res.clearCookie('adminToken');
        }
    }
    next();
};

module.exports = { protect, adminProtect, loadUserAndAdmin };
