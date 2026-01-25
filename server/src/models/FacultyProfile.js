/**
 * FacultyProfile Model
 * Stores profile data for faculty users
 * 
 * Architecture: Separation of Authentication vs Profile Data
 * 
 * Authentication Data (User model):
 * - email, password, role, isActive
 * - Used for login/logout
 * - Managed by auth system
 * 
 * Profile Data (FacultyProfile model):
 * - Professional information (designation, department, bio)
 * - Contact details (office hours, office location)
 * - Academic info (courses taught)
 * - Managed by faculty themselves
 * 
 * Why separate?
 * 1. Security: Profile updates don't touch auth data
 * 2. Flexibility: Different profiles for different roles
 * 3. Performance: Query profile data without loading auth data
 * 4. Maintainability: Clear separation of concerns
 * 5. Scalability: Easy to add new profile fields
 */

const mongoose = require('mongoose');

const facultyProfileSchema = new mongoose.Schema({
    // Reference to User model (one-to-one relationship)
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true // Each user can have only one faculty profile
    },

    // Full name (can differ from User.name for display purposes)
    fullName: {
        type: String,
        required: [true, 'Please provide full name'],
        trim: true,
        maxlength: [100, 'Name cannot exceed 100 characters']
    },

    // Academic designation/title
    designation: {
        type: String,
        required: [true, 'Please provide designation'],
        enum: {
            values: [
                'Lecturer',
                'Senior Lecturer',
                'Assistant Professor',
                'Associate Professor',
                'Professor',
                'Visiting Faculty',
                'Adjunct Professor',
                'Department Head',
                'Dean'
            ],
            message: '{VALUE} is not a valid designation'
        }
    },

    // Academic department
    department: {
        type: String,
        required: [true, 'Please provide department'],
        trim: true,
        maxlength: [100, 'Department cannot exceed 100 characters']
    },

    // University email (may differ from login email)
    universityEmail: {
        type: String,
        required: [true, 'Please provide university email'],
        lowercase: true,
        trim: true,
        match: [
            /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
            'Please provide a valid email'
        ]
    },

    // Profile image path
    profileImage: {
        type: String,
        default: 'default-faculty.png'
    },

    // Short biography
    bio: {
        type: String,
        trim: true,
        maxlength: [1000, 'Bio cannot exceed 1000 characters']
    },

    // Courses taught by this faculty
    coursesTaught: [{
        type: String,
        trim: true
    }],

    // Office hours for student consultations
    officeHours: {
        type: String,
        trim: true,
        maxlength: [200, 'Office hours cannot exceed 200 characters']
    },

    // Office location
    officeLocation: {
        type: String,
        trim: true,
        maxlength: [100, 'Office location cannot exceed 100 characters']
    },

    // Contact phone
    phone: {
        type: String,
        trim: true,
        match: [
            /^[\d\s\-\+\(\)]+$/,
            'Please provide a valid phone number'
        ]
    },

    // Research interests
    researchInterests: [{
        type: String,
        trim: true
    }],

    // Qualifications
    qualifications: [{
        type: String,
        trim: true
    }],

    // Profile status (active/inactive)
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active'
    }
}, {
    timestamps: true
});

// Indexes for optimized queries
// Note: userId index is already created via unique: true constraint
facultyProfileSchema.index({ department: 1 });
facultyProfileSchema.index({ designation: 1 });
facultyProfileSchema.index({ status: 1 });
facultyProfileSchema.index({ fullName: 'text', bio: 'text', department: 'text' });

// Virtual to populate user data
facultyProfileSchema.virtual('user', {
    ref: 'User',
    localField: 'userId',
    foreignField: '_id',
    justOne: true
});

// Ensure virtuals are included in JSON
facultyProfileSchema.set('toJSON', { virtuals: true });
facultyProfileSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('FacultyProfile', facultyProfileSchema);
