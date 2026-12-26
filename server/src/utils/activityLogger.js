/**
 * Activity Logger Utility
 * Centralized logging system for tracking user actions
 * Used across all controllers to maintain audit trail
 */

const ActivityLog = require('../models/ActivityLog');

/**
 * Log user activity
 * @param {Object} params - Activity parameters
 * @param {String} params.userId - User ID performing action
 * @param {String} params.userRole - User role (admin/faculty/student)
 * @param {String} params.actionType - Type of action (from enum)
 * @param {String} params.actionDescription - Human-readable description
 * @param {Object} params.targetResource - Optional target resource details
 * @param {Object} params.req - Express request object (for IP and user agent)
 * @param {Object} params.metadata - Optional additional data
 */
const logActivity = async ({
    userId,
    userRole,
    actionType,
    actionDescription,
    targetResource = { resourceType: 'none' },
    req = null,
    metadata = {}
}) => {
    try {
        // Extract IP and user agent from request if available
        const ipAddress = req ? (req.ip || req.connection?.remoteAddress || 'Unknown') : 'System';
        const userAgent = req ? req.get('user-agent') : 'System';

        // Create activity log entry
        await ActivityLog.create({
            userId,
            userRole,
            actionType,
            actionDescription,
            targetResource,
            ipAddress,
            userAgent,
            metadata
        });

        // Log to console in development
        if (process.env.NODE_ENV === 'development') {
            console.log(`[ACTIVITY] ${userRole.toUpperCase()} - ${actionType}: ${actionDescription}`);
        }
    } catch (error) {
        // Don't break main functionality if logging fails
        console.error('Activity logging failed:', error.message);
    }
};

/**
 * Log authentication activities
 */
const logAuth = {
    loginSuccess: (userId, userRole, req) => logActivity({
        userId,
        userRole,
        actionType: 'LOGIN_SUCCESS',
        actionDescription: `User logged in successfully`,
        req
    }),
    
    loginFailed: (email, req) => logActivity({
        userId: null, // No user ID for failed login
        userRole: 'unknown',
        actionType: 'LOGIN_FAILED',
        actionDescription: `Failed login attempt for email: ${email}`,
        req,
        metadata: { attemptedEmail: email }
    }),
    
    logout: (userId, userRole, req) => logActivity({
        userId,
        userRole,
        actionType: 'LOGOUT',
        actionDescription: `User logged out`,
        req
    }),
    
    passwordChanged: (userId, userRole, req) => logActivity({
        userId,
        userRole,
        actionType: 'PASSWORD_CHANGED',
        actionDescription: `User changed password`,
        req
    })
};

/**
 * Log CRUD operations
 */
const logCRUD = {
    created: (userId, userRole, resourceType, resourceName, resourceId, req) => logActivity({
        userId,
        userRole,
        actionType: `${resourceType.toUpperCase()}_CREATED`,
        actionDescription: `Created ${resourceType}: ${resourceName}`,
        targetResource: { resourceType, resourceId, resourceName },
        req
    }),
    
    updated: (userId, userRole, resourceType, resourceName, resourceId, req) => logActivity({
        userId,
        userRole,
        actionType: `${resourceType.toUpperCase()}_UPDATED`,
        actionDescription: `Updated ${resourceType}: ${resourceName}`,
        targetResource: { resourceType, resourceId, resourceName },
        req
    }),
    
    deleted: (userId, userRole, resourceType, resourceName, resourceId, req) => logActivity({
        userId,
        userRole,
        actionType: `${resourceType.toUpperCase()}_DELETED`,
        actionDescription: `Deleted ${resourceType}: ${resourceName}`,
        targetResource: { resourceType, resourceId, resourceName },
        req
    }),
    
    accessed: (userId, userRole, resourceType, resourceName, resourceId, req) => logActivity({
        userId,
        userRole,
        actionType: `${resourceType.toUpperCase()}_ACCESSED`,
        actionDescription: `Accessed ${resourceType}: ${resourceName}`,
        targetResource: { resourceType, resourceId, resourceName },
        req
    })
};

/**
 * Log admin actions
 */
const logAdmin = {
    passwordReset: (adminId, targetUser, req) => logActivity({
        userId: adminId,
        userRole: 'admin',
        actionType: 'PASSWORD_RESET',
        actionDescription: `Admin reset password for: ${targetUser.email}`,
        targetResource: { resourceType: 'user', resourceId: targetUser._id, resourceName: targetUser.name },
        req
    }),

    userCreated: (adminId, targetUserId, targetUserName, targetRole, req) => logActivity({
        userId: adminId,
        userRole: 'admin',
        actionType: 'USER_CREATED_BY_ADMIN',
        actionDescription: `Admin created ${targetRole} account: ${targetUserName}`,
        targetResource: { resourceType: 'user', resourceId: targetUserId, resourceName: targetUserName },
        req,
        metadata: { targetRole }
    }),
    
    userUpdated: (adminId, targetUserId, targetUserName, req) => logActivity({
        userId: adminId,
        userRole: 'admin',
        actionType: 'USER_UPDATED_BY_ADMIN',
        actionDescription: `Admin updated user: ${targetUserName}`,
        targetResource: { resourceType: 'user', resourceId: targetUserId, resourceName: targetUserName },
        req
    }),
    
    userDeleted: (adminId, targetUserId, targetUserName, req) => logActivity({
        userId: adminId,
        userRole: 'admin',
        actionType: 'USER_DELETED_BY_ADMIN',
        actionDescription: `Admin deleted user: ${targetUserName}`,
        targetResource: { resourceType: 'user', resourceId: targetUserId, resourceName: targetUserName },
        req
    }),
    
    roleChanged: (adminId, targetUserId, targetUserName, oldRole, newRole, req) => logActivity({
        userId: adminId,
        userRole: 'admin',
        actionType: 'USER_ROLE_CHANGED',
        actionDescription: `Admin changed role of ${targetUserName} from ${oldRole} to ${newRole}`,
        targetResource: { resourceType: 'user', resourceId: targetUserId, resourceName: targetUserName },
        req,
        metadata: { oldRole, newRole }
    }),
    
    statusChanged: (adminId, targetUserId, targetUserName, isActive, req) => logActivity({
        userId: adminId,
        userRole: 'admin',
        actionType: 'USER_STATUS_CHANGED',
        actionDescription: `Admin ${isActive ? 'activated' : 'deactivated'} user: ${targetUserName}`,
        targetResource: { resourceType: 'user', resourceId: targetUserId, resourceName: targetUserName },
        req,
        metadata: { isActive }
    })
};

/**
 * Log security events
 */
const logSecurity = {
    accessDenied: (userId, userRole, route, req) => logActivity({
        userId: userId || null,
        userRole: userRole || 'unknown',
        actionType: 'API_ACCESS_DENIED',
        actionDescription: `Access denied to ${route}`,
        req,
        metadata: { route }
    }),
    
    unauthorizedAttempt: (userId, userRole, action, req) => logActivity({
        userId: userId || null,
        userRole: userRole || 'unknown',
        actionType: 'UNAUTHORIZED_ACCESS_ATTEMPT',
        actionDescription: `Unauthorized attempt: ${action}`,
        req,
        metadata: { action }
    })
};

module.exports = {
    logActivity,
    logAuth,
    logCRUD,
    logAdmin,
    logSecurity
};
