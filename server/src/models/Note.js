/**
 * Note Model
 * Defines the schema for study notes
 */

const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please provide a title for the note'],
        trim: true,
        maxlength: [100, 'Title cannot be more than 100 characters']
    },
    content: {
        type: String,
        required: [true, 'Please provide content for the note']
    },
    category: {
        type: String,
        enum: ['class-notes', 'lecture-summary', 'study-guide', 'other'],
        default: 'class-notes'
    },
    subject: {
        type: String,
        trim: true,
        maxlength: [50, 'Subject cannot be more than 50 characters']
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        default: null // null for backward compatibility
    },
    tags: [{
        type: String,
        trim: true
    }],
    isFavorite: {
        type: Boolean,
        default: false
    },
    attachments: [{
        filename: String,
        url: String
    }],
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Index for faster queries
noteSchema.index({ user: 1, createdAt: -1 });
noteSchema.index({ title: 'text', content: 'text' }); // Text search index

module.exports = mongoose.model('Note', noteSchema);
