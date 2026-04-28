const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema({
    event: {
        type: String,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    department: {
        type: String,
        required: true
    },
    message: {
        type: String,
        default: ''
    },
    time: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Registration', registrationSchema);
