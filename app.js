const express = require('express');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const path = require('path');
const { loadUserAndAdmin } = require('./middleware/authMiddleware');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// Import routes
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const eventRoutes = require('./routes/eventRoutes');
const pageRoutes = require('./routes/pageRoutes');
const galleryRoutes = require('./routes/galleryRoutes');

const app = express();

// View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cookie parser and session
app.use(cookieParser());
app.use(session({
    secret: process.env.SESSION_SECRET || 'fallback-secret-key',
    resave: false,
    saveUninitialized: false,
}));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Middleware to load user/admin locals
app.use(loadUserAndAdmin);

// Mount routes
app.use('/', authRoutes);
app.use('/', adminRoutes);
app.use('/', eventRoutes);
app.use('/', pageRoutes);
app.use('/', galleryRoutes);

// Error Handling Middlewares
app.use(notFound);
app.use(errorHandler);

module.exports = app;
