/**
 * Resource Model
 * Defines the schema for online learning resources
 */

const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please provide a title for the resource'],
        trim: true,
        maxlength: [100, 'Title cannot be more than 100 characters']
    },
    description: {
        type: String,
        trim: true,
        maxlength: [500, 'Description cannot be more than 500 characters']
    },
    url: {
        type: String,
        required: [true, 'Please provide a URL for the resource'],
        trim: true,
        match: [/^https?:\/\//i, 'The URL must start with http:// or https://']
    },
    type: {
        type: String,
        enum: ['video', 'article', 'pdf', 'website', 'tutorial', 'other'],
        default: 'other'
    },
    category: {
        type: String,
        required: [true, 'Please provide a category'],
        trim: true
    },
    subject: {
        type: String,
        trim: true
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
    thumbnail: {
        type: String,
        trim: true
    },
    isFeatured: {
        type: Boolean,
        default: false
    },
    attachments: [{
        filename: String,
        url: String
    }],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Index for faster queries
resourceSchema.index({ category: 1, type: 1 });
resourceSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Resource', resourceSchema);
