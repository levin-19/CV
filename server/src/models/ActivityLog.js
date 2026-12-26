/**
 * Activity Log Model
 * Tracks all user actions for admin monitoring and security
 * This model is READ-ONLY - logs cannot be modified or deleted by users
 */

const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
    // User who performed the action
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null, // failed logins have no user
        index: true
    },
    
    // User role at time of action
    userRole: {
        type: String,
        enum: ['admin', 'faculty', 'student', 'unknown'],
        required: true,
        index: true
    },
    
    // Type of action performed
    actionType: {
        type: String,
        enum: [
            // Authentication
            'LOGIN_SUCCESS',
            'LOGIN_FAILED',
            'LOGOUT',
            'PASSWORD_CHANGED',
            'PASSWORD_RESET',
            
            // Profile Management
            'PROFILE_VIEWED',
            'PROFILE_UPDATED',
            'PROFILE_IMAGE_UPLOADED',
            
            // Notes
            'NOTE_CREATED',
            'NOTE_UPDATED',
            'NOTE_DELETED',
            'NOTE_FAVORITED',
            
            // Assignments
            'ASSIGNMENT_CREATED',
            'ASSIGNMENT_UPDATED',
            'ASSIGNMENT_DELETED',
            'ASSIGNMENT_SUBMITTED',
            'ASSIGNMENT_FILE_UPLOADED',
            
            // Resources
            'RESOURCE_CREATED',
            'RESOURCE_UPDATED',
            'RESOURCE_DELETED',
            'RESOURCE_ACCESSED',
            
            // Exams
            'EXAM_CREATED',
            'EXAM_UPDATED',
            'EXAM_DELETED',
            'EXAM_VIEWED',
            
            // Faculty
            'FACULTY_PROFILE_CREATED',
            'FACULTY_PROFILE_UPDATED',
            'FACULTY_PROFILE_DELETED',
            'FACULTY_SEARCHED',
            
            // Admin Actions
            'USER_CREATED_BY_ADMIN',
            'USER_UPDATED_BY_ADMIN',
            'USER_DELETED_BY_ADMIN',
            'USER_ROLE_CHANGED',
            'USER_STATUS_CHANGED',
            'ADMIN_PROFILE_UPDATED',
            
            // System
            'API_ACCESS_DENIED',
            'UNAUTHORIZED_ACCESS_ATTEMPT'
        ],
        required: true,
        index: true
    },
    
    // Human-readable description
    actionDescription: {
        type: String,
        required: true
    },
    
    // Target resource (optional)
    targetResource: {
        resourceType: {
            type: String,
            enum: ['note', 'assignment', 'resource', 'exam', 'user', 'faculty', 'profile', 'none'],
            default: 'none'
        },
        resourceId: {
            type: mongoose.Schema.Types.ObjectId
        },
        resourceName: String
    },
    
    // IP address for security tracking
    ipAddress: {
        type: String,
        default: 'Unknown'
    },
    
    // User agent for device tracking
    userAgent: {
        type: String
    },
    
    // Additional metadata (flexible field for extra info)
    metadata: {
        type: mongoose.Schema.Types.Mixed
    }
}, {
    timestamps: true // Auto-creates createdAt and updatedAt
});

// Indexes for performance
activityLogSchema.index({ createdAt: -1 }); // Sort by newest first
activityLogSchema.index({ userId: 1, createdAt: -1 }); // User activity timeline
activityLogSchema.index({ actionType: 1, createdAt: -1 }); // Filter by action
activityLogSchema.index({ userRole: 1, createdAt: -1 }); // Filter by role

// Prevent updates and deletions (Read-only logs)
activityLogSchema.pre('findOneAndUpdate', function() {
    throw new Error('Activity logs cannot be modified');
});

activityLogSchema.pre('findOneAndDelete', function() {
    throw new Error('Activity logs cannot be deleted');
});

// Virtual for formatted date
activityLogSchema.virtual('formattedDate').get(function() {
    return this.createdAt.toLocaleString();
});

// Include virtuals in JSON
activityLogSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
