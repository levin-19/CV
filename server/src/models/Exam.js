/**
 * Exam Model
 * Defines the schema for exam routines/schedules
 */

const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
    subject: {
        type: String,
        required: [true, 'Please provide a subject name'],
        trim: true,
        maxlength: [100, 'Subject cannot be more than 100 characters']
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        default: null // null for backward compatibility
    },
    examType: {
        type: String,
        enum: ['midterm', 'final', 'quiz', 'practical', 'viva', 'other'],
        default: 'other'
    },
    date: {
        type: Date,
        required: [true, 'Please provide an exam date']
    },
    time: {
        type: String,
        required: [true, 'Please provide an exam time'],
        trim: true
    },
    duration: {
        type: Number, // Duration in minutes
        required: [true, 'Please provide exam duration']
    },
    venue: {
        type: String,
        required: [true, 'Please provide a venue'],
        trim: true,
        maxlength: [100, 'Venue cannot be more than 100 characters']
    },
    roomNumber: {
        type: String,
        trim: true
    },
    totalMarks: {
        type: Number
    },
    instructions: {
        type: String,
        trim: true
    },
    syllabus: {
        type: String,
        trim: true
    },
    semester: {
        type: String,
        trim: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Index for faster queries
examSchema.index({ date: 1, time: 1 });
examSchema.index({ subject: 1 });

// Virtual for checking if exam is upcoming
examSchema.virtual('isUpcoming').get(function() {
    return this.date >= new Date();
});

module.exports = mongoose.model('Exam', examSchema);
