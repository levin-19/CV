/**
 * AdminProfile Model
 * Stores profile data for Super Admin
 * 
 * ARCHITECTURE:
 * - Separation: Auth (User) vs Profile (AdminProfile)
 * - Security: Profile updates don't affect login credentials
 * - Audit: Tracks admin activity and contact info
 * 
 * WHY SEPARATE MODEL:
 * 1. Admin profile updates don't touch authentication
 * 2. Can store admin-specific fields (contact, last activity)
 * 3. Maintains consistent architecture with FacultyProfile
 * 4. Better for security audits
 */

const mongoose = require('mongoose');

const adminProfileSchema = new mongoose.Schema({
    // Reference to User model (one-to-one)
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },

    // Full name (display purposes)
    fullName: {
        type: String,
        required: [true, 'Please provide full name'],
        trim: true,
        maxlength: [100, 'Name cannot exceed 100 characters']
    },

    // Email (read-only, synced from User)
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },

    // Profile image
    profileImage: {
        type: String,
        default: 'default-admin.png'
    },

    // Contact number
    contactNumber: {
        type: String,
        trim: true,
        match: [
            /^[\d\s\-\+\(\)]+$/,
            'Please provide a valid phone number'
        ]
    },

    // Admin department/division
    department: {
        type: String,
        default: 'IT Administration',
        trim: true
    },

    // Job title
    designation: {
        type: String,
        default: 'System Administrator',
        trim: true
    },

    // Last login tracking (for security)
    lastLogin: {
        type: Date,
        default: null
    },

    // Last activity tracking
    lastActivity: {
        type: Date,
        default: Date.now
    },

    // Bio
    bio: {
        type: String,
        trim: true,
        maxlength: [500, 'Bio cannot exceed 500 characters']
    },

    // System permissions (for future expansion)
    permissions: {
        canCreateUsers: { type: Boolean, default: true },
        canDeleteUsers: { type: Boolean, default: true },
        canManageRoles: { type: Boolean, default: true },
        canViewLogs: { type: Boolean, default: true },
        canManageContent: { type: Boolean, default: true }
    }
}, {
    timestamps: true
});

// Update lastActivity on any profile update
adminProfileSchema.pre('save', function(next) {
    this.lastActivity = new Date();
    next();
});

module.exports = mongoose.model('AdminProfile', adminProfileSchema);
