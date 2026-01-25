/**
 * Faculty Model
 * Defines the schema for university faculty/instructor profiles
 */

const mongoose = require('mongoose');

const facultySchema = new mongoose.Schema({
    // Full name of the faculty member
    // Required for identification and display purposes
    fullName: {
        type: String,
        required: [true, 'Please provide the faculty full name'],
        trim: true,
        maxlength: [100, 'Name cannot be more than 100 characters']
    },

    // Academic designation/title
    // Important for students to understand faculty's academic standing
    designation: {
        type: String,
        required: [true, 'Please provide the designation'],
        enum: {
            values: [
                'Lecturer',
                'Senior Lecturer',
                'Assistant Professor',
                'Associate Professor',
                'Professor',
                'Visiting Faculty',
                'Adjunct Professor',
                'Department Head'
            ],
            message: '{VALUE} is not a valid designation'
        }
    },

    // Academic department
    // Helps students find faculty by their department
    department: {
        type: String,
        required: [true, 'Please provide the department'],
        trim: true,
        maxlength: [100, 'Department cannot be more than 100 characters']
    },

    // Official university email
    // Primary contact method for students; must be unique
    email: {
        type: String,
        required: [true, 'Please provide a university email'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [
            /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
            'Please provide a valid email address'
        ]
    },

    // Profile photo path
    // Visual identification for faculty; defaults to placeholder
    profilePhoto: {
        type: String,
        default: 'default-faculty.png'
    },

    // Short biography
    // Provides background info about faculty's expertise and experience
    bio: {
        type: String,
        trim: true,
        maxlength: [1000, 'Bio cannot be more than 1000 characters']
    },

    // List of courses taught by this faculty
    // Helps students find instructors for specific subjects
    coursesTaught: [{
        type: String,
        trim: true
    }],

    // Office location for in-person meetings
    officeLocation: {
        type: String,
        trim: true,
        maxlength: [100, 'Office location cannot be more than 100 characters']
    },

    // Office hours for student consultations
    officeHours: {
        type: String,
        trim: true,
        maxlength: [200, 'Office hours cannot be more than 200 characters']
    },

    // Phone/extension for contact
    phone: {
        type: String,
        trim: true,
        match: [
            /^[\d\s\-\+\(\)]+$/,
            'Please provide a valid phone number'
        ]
    },

    // Active/Inactive status
    // Allows soft-delete; inactive faculty won't show in student views
    isActive: {
        type: Boolean,
        default: true
    },

    // Reference to admin who created this profile
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    // Automatically manage createdAt and updatedAt timestamps
    timestamps: true
});

// Indexes for optimized queries
facultySchema.index({ department: 1 });                    // Filter by department
facultySchema.index({ designation: 1 });                   // Filter by designation
facultySchema.index({ isActive: 1 });                      // Filter active/inactive
facultySchema.index({ fullName: 'text', bio: 'text' });    // Text search

module.exports = mongoose.model('Faculty', facultySchema);
