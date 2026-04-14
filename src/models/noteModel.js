const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true,
    },
    note: {
        type: Number,
        required: true,
        validate: {
            validator: Number.isInteger,
            message: 'Note must be an integer value.',
        },
    },
}, { timestamps: true });

const Note = mongoose.model('Note', noteSchema);

module.exports = Note;
