require('dotenv').config({ quiet: true });
const express = require('express');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const app = express();
const mongoose = require("mongoose");
const { OAuth2Client } = require('google-auth-library');
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Import models
const User = require('./models/User');
const Admin = require('./models/Admin');
const Event = require('./models/Event');
const Message = require('./models/Message');
const Registration = require('./models/Registration');

app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/uploads/')
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname))
    }
});
const upload = multer({ storage: storage });

const JWT_SECRET = process.env.JWT_SECRET || 'college-event-secret-key';
app.use(cookieParser());

// Make user and admin available in all views
app.use((req, res, next) => {
    res.locals.GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
    res.locals.user = null;
    res.locals.admin = null;

    if (req.cookies.userToken) {
        try {
            res.locals.user = jwt.verify(req.cookies.userToken, JWT_SECRET);
        } catch (err) {
            res.clearCookie('userToken');
        }
    }

    if (req.cookies.adminToken) {
        try {
            res.locals.admin = jwt.verify(req.cookies.adminToken, JWT_SECRET);
        } catch (err) {
            res.clearCookie('adminToken');
        }
    }
    next();
});
app.set('view engine', 'ejs');
app.set('views', __dirname + '/views');

// MongoDB connection
mongoose.connect('mongodb://127.0.0.1:27017/collegeEventDB')
    .then(() => console.log("Connected to MongoDB..."))
    .catch(err => console.error("Connection failed", err));

// ================= HOME =================
app.get('/', async (req, res) => {
    try {
        const events = await Event.find().sort({ createdAt: -1 });
        const username = res.locals.user?.name;
        res.render('home', { events, username });
    } catch (err) {
        console.log("Home Load Error:", err);
        res.send("Error loading events ⚠");
    }
});

// ================= AUTH =================
app.get('/signup', (req, res) => {
    res.render('signup');
});

app.get('/login', (req, res) => {
    const msg = req.query.msg || null;
    res.render('login', { msg });
});

app.post('/auth/google', async (req, res) => {
    try {
        const { credential } = req.body;
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();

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
        const token = jwt.sign(userData, JWT_SECRET, { expiresIn: '5m' });
        res.cookie('userToken', token, { httpOnly: true, maxAge: 5 * 60 * 1000 });

        res.json({ success: true });
    } catch (error) {
        console.error('Google Auth Error:', error);
        res.status(401).json({ success: false, error: 'Authentication failed' });
    }
});

app.post('/signup', upload.single('profilePic'), async (req, res) => {
    try {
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
        res.redirect("./");
    } catch (err) {
        console.error("Signup error:", err);
        res.render('signup', { error: "Error during signup. Please try again." });
    }
});

app.post('/login', async (req, res) => {
    try {
        const user = await User.findOne({
            email: req.body.email,
            password: req.body.password
        });

        if (!user) {
            return res.render('login', { error: "Invalid credential" });
        }

        const userData = {
            name: user.name,
            email: user.email,
            profilePic: user.profilePic || null
        };
        const token = jwt.sign(userData, JWT_SECRET, { expiresIn: '5m' });
        res.cookie('userToken', token, { httpOnly: true, maxAge: 5 * 60 * 1000 });
        res.redirect('/');
    } catch (err) {
        console.error("Login error:", err);
        res.render('login', { error: "Error during login. Please try again." });
    }
});

// Forgot password page
app.get('/forgot-password', (req, res) => {
    res.render('forgotPassword');
});

// Reset password
app.post('/reset-password', async (req, res) => {
    const { email, newPassword, confirmPassword } = req.body;
    if (newPassword !== confirmPassword) {
        return res.render('forgotPassword', { error: 'Passwords do not match.' });
    }
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.render('forgotPassword', { error: 'No account found with this email.' });
        }
        user.password = newPassword;
        await user.save();
        res.redirect('/login?msg=' + encodeURIComponent('Password reset successfully! Please login with your new password.'));
    } catch (err) {
        console.error("Reset password error:", err);
        res.render('forgotPassword', { error: 'Error resetting password.' });
    }
});

// ================= PAGES =================
app.get('/about', (req, res) => {
    res.render('about');
});

app.get('/contact', (req, res) => {
    const success = req.query.success || null;
    const error = req.query.error || null;
    res.render('contact', { success, error });
});

// ================= CONTACT =================
app.post('/contact', async (req, res) => {
    try {
        const message = new Message(req.body);
        await message.save();
        res.redirect('/contact?success=' + encodeURIComponent('Message Saved ✅'));
    } catch (err) {
        console.error("Contact form error:", err);
        res.redirect('/contact?error=' + encodeURIComponent('Error saving message. Please try again.'));
    }
});

// ================= ADMIN LOGIN =================
app.get('/admin/login', (req, res) => {
    if (req.cookies.adminToken) return res.redirect('/admin');
    const error = req.query.error || null;
    res.render('adminLogin', { error });
});

app.post('/admin/login', async (req, res) => {
    try {
        const admin = await Admin.findOne({
            email: req.body.email,
            password: req.body.password
        });
        if (!admin) {
            return res.render('adminLogin', { error: 'Invalid admin credentials.' });
        }
        const adminData = { name: admin.name, email: admin.email };
        const token = jwt.sign(adminData, JWT_SECRET, { expiresIn: '5m' });
        res.cookie('adminToken', token, { httpOnly: true, maxAge: 5 * 60 * 1000 });
        res.redirect('/admin');
    } catch (err) {
        console.error("Admin login error:", err);
        res.render('adminLogin', { error: 'Error during admin login.' });
    }
});

app.get('/admin/logout', (req, res) => {
    res.clearCookie('adminToken');
    res.redirect('/admin/login');
});

// ================= ADMIN (protected) =================
app.get('/admin', requireAdmin, async (req, res) => {
    try {
        const messages = await Message.find().sort({ createdAt: -1 });
        const registrations = await Registration.find().sort({ createdAt: -1 });
        const events = await Event.find().sort({ createdAt: -1 });
        res.render('admin', { messages, registrations, events });
    } catch (err) {
        console.error("Admin dashboard error:", err);
        res.render('admin', {
            messages: [],
            registrations: [],
            events: [],
            error: "Error loading admin dashboard. Please refresh."
        });
    }
});

app.get('/messages', requireAdmin, async (req, res) => {
    try {
        const messages = await Message.find().sort({ createdAt: -1 });
        const registrations = await Registration.find().sort({ createdAt: -1 });
        const events = await Event.find().sort({ createdAt: -1 });
        res.render('admin', { messages, registrations, events });
    } catch (err) {
        console.error("Messages page error:", err);
        res.render('admin', {
            messages: [],
            registrations: [],
            events: [],
            error: "Error loading messages. Please refresh."
        });
    }
});

// Logout
app.get('/logout', (req, res) => {
    res.clearCookie('userToken');
    res.redirect('/');
});

// Middleware: require login for event registration
function requireLogin(req, res, next) {
    if (!req.cookies.userToken) {
        return res.redirect('/login?msg=' + encodeURIComponent('Please login to register for events'));
    }
    try {
        req.user = jwt.verify(req.cookies.userToken, JWT_SECRET);
        next();
    } catch (err) {
        res.clearCookie('userToken');
        return res.redirect('/login?msg=' + encodeURIComponent('Session expired. Please login again'));
    }
}

// Middleware: require admin login
function requireAdmin(req, res, next) {
    if (!req.cookies.adminToken) {
        return res.redirect('/admin/login?error=' + encodeURIComponent('Please login as admin to access this page'));
    }
    try {
        req.admin = jwt.verify(req.cookies.adminToken, JWT_SECRET);
        next();
    } catch (err) {
        res.clearCookie('adminToken');
        return res.redirect('/admin/login?error=' + encodeURIComponent('Session expired. Please login again'));
    }
}

// ================= EVENT REGISTRATION =================
app.post('/register-event', requireLogin, async (req, res) => {
    try {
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
    } catch (err) {
        console.error("Event registration error:", err);
        res.render('registrations', {
            regs: [],
            error: "Error registering for event. Please try again."
        });
    }
});

app.get('/registrations', requireAdmin, async (req, res) => {
    try {
        const regs = await Registration.find().sort({ createdAt: -1 });
        res.render('registrations', { regs });
    } catch (err) {
        console.error("Registrations page error:", err);
        res.render('registrations', {
            regs: [],
            error: "Error loading registrations. Please refresh."
        });
    }
});

// ================= ADD EVENT (admin only) =================
app.get('/add-event', requireAdmin, (req, res) => {
    const error = req.query.error || null;
    res.render('addEvent', { error });
});

app.post('/add-event', requireAdmin, async (req, res) => {
    try {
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
    } catch (err) {
        console.error("Add event error:", err);
        res.redirect('/add-event?error=' + encodeURIComponent('Error adding event. Please try again.'));
    }
});

// ================= DELETE EVENT (admin only) =================
app.post('/delete-event/:id', requireAdmin, async (req, res) => {
    try {
        const id = req.params.id;
        await Event.deleteOne({ id: id });
        res.redirect('/admin');
    } catch (err) {
        console.error("Delete event error:", err);
        res.redirect('/admin?error=' + encodeURIComponent('Error deleting event. Please try again.'));
    }
});

// ================= EDIT EVENT (admin only) =================
app.get('/edit-event/:id', requireAdmin, async (req, res) => {
    try {
        const event = await Event.findOne({ id: req.params.id });
        if (!event) return res.redirect('/admin');
        res.render('editEvent', { event });
    } catch (err) {
        console.error("Edit event page error:", err);
        res.redirect('/admin?error=' + encodeURIComponent('Error loading event for editing. Please try again.'));
    }
});

app.post('/edit-event/:id', requireAdmin, async (req, res) => {
    try {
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
    } catch (err) {
        console.error("Update event error:", err);
        res.redirect('/edit-event/' + req.params.id + '?error=' + encodeURIComponent('Error updating event. Please try again.'));
    }
});

// ================= SERVER =================
const http = require('http');

const server = http.createServer(app);

server.listen(3000, () => {
    console.log("Server running on port 3000 🚀");
});