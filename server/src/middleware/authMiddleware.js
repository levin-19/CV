/**
 * Authentication Middleware
 * Protects routes and verifies JWT tokens
 * 
 * Role Hierarchy:
 * - admin: Full system access, can manage all users and content
 * - faculty: Can manage own profile, view students
 * - student: Can manage own content, view faculty
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Protect routes - Verify JWT token
 * Adds user object to req.user if token is valid
 */
const protect = async (req, res, next) => {
    let token;

    // Check for token in Authorization header
    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        // Get token from header (Bearer <token>)
        token = req.headers.authorization.split(' ')[1];
    }

    // Check if token exists
    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized - No token provided'
        });
    }

    try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Get user from token payload
        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized - User not found'
            });
        }

        if (!user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized - Account is deactivated'
            });
        }

        // Attach user to request object
        req.user = user;
        next();

    } catch (error) {
        console.error('Auth Middleware Error:', error.message);
        
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Not authorized - Invalid token'
            });
        }

        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Not authorized - Token expired'
            });
        }

        return res.status(401).json({
            success: false,
            message: 'Not authorized'
        });
    }
};

/**
 * Authorize by role - Check if user has required role
 * Must be used AFTER protect middleware
 * 
 * Role Responsibilities:
 * - admin: Manage users, faculty, all content, system settings
 * - faculty: Manage own profile, view student directory
 * - student: Manage own notes/assignments, view faculty directory
 * 
 * @param  {...string} roles - Allowed roles (e.g., 'admin', 'faculty', 'student')
 */
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Access denied. Required role: ${roles.join(' or ')}`
            });
        }
        next();
    };
};

/**
 * Check if user is faculty - specific middleware for faculty routes
 */
const isFaculty = (req, res, next) => {
    if (req.user.role !== 'faculty') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Faculty only.'
        });
    }
    next();
};

/**
 * Check if user is admin - specific middleware for admin routes
 */
const isAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Admin only.'
        });
    }
    next();
};

/**
 * Check if user can view faculty profiles
 * Students, faculty, and admin can all view
 */
const canViewFaculty = (req, res, next) => {
    const allowedRoles = ['student', 'faculty', 'admin'];
    if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({
            success: false,
            message: 'Access denied.'
        });
    }
    next();
};

module.exports = {
    protect,
    authorize,
    isFaculty,
    isAdmin,
    canViewFaculty
};
