const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    age: {
        type: Number,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    enrolled: {
        type: Boolean,
        default: true,
    },
}, { timestamps: true });

const Student = mongoose.model('Student', studentSchema);

module.exports = Student;