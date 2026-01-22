/**
 * User Model
 * Defines the schema for user accounts
 * 
 * Architecture: Single User collection for authentication
 * - All users (student, faculty, admin) authenticate through this model
 * - Role field determines access level and profile type
 * - Profile data stored in separate collections (StudentProfile, FacultyProfile)
 * 
 * Why shared User model is better than separate auth tables:
 * 1. Single authentication logic - no code duplication
 * 2. Easy role management - just update the role field
 * 3. Consistent JWT handling across all user types
 * 4. Simpler database design - one source of truth for auth
 * 5. Easy to extend - add new roles without new tables
 * 6. Better security - centralized password hashing and validation
 */

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide a name'],
        trim: true,
        maxlength: [50, 'Name cannot be more than 50 characters']
    },
    email: {
        type: String,
        required: [true, 'Please provide an email'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [
            /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
            'Please provide a valid email'
        ]
    },
    password: {
        type: String,
        required: [true, 'Please provide a password'],
        minlength: [6, 'Password must be at least 6 characters'],
        select: false // Don't include password in queries by default
    },
    role: {
        type: String,
        enum: ['student', 'faculty', 'admin'],
        default: 'student'
    },
    avatar: {
        type: String,
        default: 'default-avatar.png'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    // Flag to check if profile is complete (for faculty)
    profileCompleted: {
        type: Boolean,
        default: false
    },
    // Reference to admin who created this user (for audit trail)
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    // Last login timestamp (for security monitoring)
    lastLogin: {
        type: Date,
        default: null
    },
    // Temporary password flag (user must change on first login)
    mustChangePassword: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true // Automatically adds createdAt and updatedAt
});

// Index for faster queries
// Note: email index is already created via unique: true constraint
userSchema.index({ role: 1 });

module.exports = mongoose.model('User', userSchema);
