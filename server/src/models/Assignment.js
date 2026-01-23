/**
 * Assignment Model
 * Defines the schema for assignments
 */

const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please provide a title for the assignment'],
        trim: true,
        maxlength: [100, 'Title cannot be more than 100 characters']
    },
    description: {
        type: String,
        trim: true
    },
    subject: {
        type: String,
        required: [true, 'Please provide a subject'],
        trim: true,
        maxlength: [50, 'Subject cannot be more than 50 characters']
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        default: null // null for backward compatibility
    },
    dueDate: {
        type: Date,
        required: [true, 'Please provide a due date']
    },
    status: {
        type: String,
        enum: ['pending', 'in-progress', 'submitted', 'graded'],
        default: 'pending'
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium'
    },
    grade: {
        type: String,
        trim: true
    },
    submittedAt: {
        type: Date
    },
    attachments: [{
        filename: String,
        url: String
    }],
    tags: [{
        type: String,
        trim: true
    }],
    notes: {
        type: String,
        trim: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Index for faster queries
assignmentSchema.index({ user: 1, dueDate: 1 });
assignmentSchema.index({ user: 1, status: 1 });

// Virtual for checking if assignment is overdue
assignmentSchema.virtual('isOverdue').get(function() {
    return this.status === 'pending' && this.dueDate < new Date();
});

module.exports = mongoose.model('Assignment', assignmentSchema);
