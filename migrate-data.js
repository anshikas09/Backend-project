const mongoose = require('mongoose');
const fs = require('fs');

// Import models
const User = require('./models/User');
const Admin = require('./models/Admin');
const Event = require('./models/Event');
const Message = require('./models/Message');
const Registration = require('./models/Registration');

// MongoDB connection
mongoose.connect('mongodb://127.0.0.1:27017/collegeEventDB')
.then(() => console.log("Connected to MongoDB for migration..."))
.catch(err => console.error("Connection failed", err));

// Helper function to read JSON files
function readData(filePath) {
    if (!fs.existsSync(filePath)) {
        console.log(`File ${filePath} does not exist, skipping...`);
        return [];
    }
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

async function migrateData() {
    try {
        console.log("Starting data migration...");

        // Clear existing data
        await User.deleteMany({});
        await Admin.deleteMany({});
        await Event.deleteMany({});
        await Message.deleteMany({});
        await Registration.deleteMany({});
        console.log("Cleared existing data from MongoDB");

        // Migrate Users
        const users = readData('./data/users.json');
        if (users.length > 0) {
            await User.insertMany(users);
            console.log(`Migrated ${users.length} users`);
        }

        // Migrate Admins
        const admins = readData('./data/admins.json');
        if (admins.length > 0) {
            await Admin.insertMany(admins);
            console.log(`Migrated ${admins.length} admins`);
        }

        // Migrate Events
        const events = readData('./data/events.json');
        if (events.length > 0) {
            await Event.insertMany(events);
            console.log(`Migrated ${events.length} events`);
        }

        // Migrate Messages
        const messages = readData('./data/messages.json');
        if (messages.length > 0) {
            await Message.insertMany(messages);
            console.log(`Migrated ${messages.length} messages`);
        }

        // Migrate Registrations
        const registrations = readData('./data/registrations.json');
        if (registrations.length > 0) {
            await Registration.insertMany(registrations);
            console.log(`Migrated ${registrations.length} registrations`);
        }

        console.log("Data migration completed successfully!");
        
        // Close the connection
        mongoose.connection.close();
        
    } catch (error) {
        console.error("Migration error:", error);
        mongoose.connection.close();
    }
}

// Run migration
migrateData();
